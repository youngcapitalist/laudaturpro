import { getProfessorById } from "./access.js";

/** Arviointimalli — esseiden arviointiin kannattaa käyttää chat-mallia vahvempaa mallia. */
const GRADER_MODEL = process.env.OPENAI_GRADER_MODEL || "gpt-4o";

const TYPE_CRITERIA = {
  lukutaito:
    "Yo-kokeen lukutaidon tehtävä: arvioi tekstin ymmärtämistä, analyysin osuvuutta (keinot ja niiden vaikutus, ei pelkkä referointi), tulkintojen perustelua tekstiesimerkein, rakennetta ja asiatyylistä kieltä.",
  kirjoitustaito:
    "Yo-kokeen kirjoitustaidon tehtävä: arvioi tehtävänannon noudattamista, oman näkökulman ja pohdinnan syvyyttä, aineiston käyttöä ja lähteiden mainitsemista, jäsentelyä (otsikko, johdanto, kappaleet, lopetus) ja kielenhuoltoa.",
  esseevastaus:
    "Yo-tyylinen esseevastaus: arvioi käsitteiden täsmällistä käyttöä, tiedon oikeellisuutta, perustelujen ja esimerkkien laatua, pohdinnan syvyyttä ja jäsentelyä.",
  soveltava:
    "Yo-tyylinen soveltava tehtävä: arvioi, vastaako opiskelija jokaiseen alakohtaan, käyttääkö hän oppiaineen käsitteitä täsmällisesti ja soveltaako tietoa annettuun tilanteeseen perustellen.",
  laskutehtava:
    "Yo-tyylinen laskutehtävä: arvioi ratkaisun oikeellisuutta, välivaiheiden näkyvyyttä ja perusteluja, merkintöjä, yksiköitä ja vastauksen selkeää ilmoittamista. Oikea vastaus ilman perusteluja ei saa täysiä pisteitä.",
};

function buildPrompt(task, answerText) {
  const professor = getProfessorById(task.subject);
  return [
    `Olet kokenut suomalainen ylioppilastutkinnon sensori aineessa ${professor?.role || task.subject}.`,
    "Arvioi opiskelijan harjoitusvastaus yo-kokeen arviointitavan mukaisesti: reilusti mutta ei liian kiltisti, jotta opiskelija tietää todellisen tasonsa.",
    TYPE_CRITERIA[task.type] || TYPE_CRITERIA.esseevastaus,
    "",
    `TEHTÄVÄ: ${task.title} (maksimi ${task.maxPoints} pistettä)`,
    task.sourceMaterial ? `\nAINEISTO:\n${task.sourceMaterial}` : "",
    `\nTEHTÄVÄNANTO:\n${task.assignment}`,
    `\nOPISKELIJAN VASTAUS:\n"""\n${answerText.slice(0, 20000)}\n"""`,
    "",
    "Palauta JSON-objekti, jossa kentät:",
    `- "score": kokonaisluku 0–${task.maxPoints}`,
    '- "strengths": 2–3 lyhyttä, konkreettista vahvuutta, jotka viittaavat vastauksen kohtiin',
    '- "improvements": 2–4 konkreettista kehityskohdetta, joissa kerrotaan mitä tehdä toisin (esim. puuttuva alakohta, perustelematon väite, kielivirhe ja sen korjaus)',
    '- "next_step": yksi virke siitä, mitä opiskelijan kannattaa harjoitella seuraavaksi',
    "Kirjoita suomeksi ja puhuttele opiskelijaa sinä-muodossa. Älä keksi vastaukseen asioita, joita siinä ei ole.",
  ]
    .filter(Boolean)
    .join("\n");
}

function formatFeedback(result) {
  const lines = [];
  if (result.strengths?.length) {
    lines.push("Vahvuudet:");
    for (const s of result.strengths) lines.push(`• ${s}`);
  }
  if (result.improvements?.length) {
    if (lines.length) lines.push("");
    lines.push("Kehitettävää:");
    for (const s of result.improvements) lines.push(`• ${s}`);
  }
  if (result.next_step) {
    lines.push("", `Seuraava askel: ${result.next_step}`);
  }
  return lines.join("\n");
}

/**
 * AI-arvio harkkakoevastaukselle. Palauttaa { score, feedback } tai null,
 * jos arviointi ei onnistu (silloin vastaus jää opettajan tarkastettavaksi).
 */
export async function gradeExamAnswer(task, answerText) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || !task) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50_000);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: GRADER_MODEL,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: buildPrompt(task, answerText) }],
      }),
    });
    if (!res.ok) {
      console.error("[exam-grader]", res.status, await res.text().catch(() => ""));
      return null;
    }
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
    const score = Number.parseInt(parsed.score, 10);
    if (!Number.isFinite(score)) return null;
    const feedback = formatFeedback(parsed);
    if (!feedback) return null;
    return { score: Math.max(0, Math.min(task.maxPoints, score)), feedback };
  } catch (e) {
    console.error("[exam-grader]", e?.message || e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
