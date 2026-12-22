import { reconcileAnswer } from "./answer-consistency.js";
import { levelInfo } from "./practice-levels.js";

const PRACTICE_MODEL = process.env.OPENAI_PRACTICE_MODEL || "gpt-4o";
export const AI_SET_SIZE = 8;

const SUBJECT_GUIDANCE = {
  englanti:
    "Kirjoita kysymykset ja vaihtoehdot englanniksi (kuten yo-kokeen englannin pitkässä oppimäärässä), mutta selitykset suomeksi. Vaihtele kielioppia, sanastoa, kollokaatioita, luetunymmärtämistä (lyhyt 1–3 virkkeen katkelma kysymyksessä) ja kirjoittamisen rekisteriä.",
  "matikka-lyhyt":
    "Lyhyen matematiikan (MAB) yo-tehtäviä. Laske jokainen tulos huolellisesti välivaiheineen selitykseen ennen kuin päätät oikean vastauksen. Väärien vaihtoehtojen tulee olla tyypillisiä virheitä (esim. väärä prosenttipohja, unohtunut negatiivinen juuri). Käytä suomalaista desimaalipilkkua.",
  "matikka-pitka":
    "Pitkän matematiikan yo-tehtäviä. Laske jokainen tulos huolellisesti välivaiheineen selitykseen ennen kuin päätät oikean vastauksen. Käytä suomalaista desimaalipilkkua.",
  aidinkieli:
    "Äidinkielen ja kirjallisuuden yo-kokeen (lukutaito ja kirjoitustaito) tehtäviä: argumentaatio ja vaikuttaminen, kielikuvat ja tyylikeinot, tekstilajit, kirjallisuuden käsitteet ja historia, kielenhuolto (Kielitoimiston suositusten mukaan). Tee tarvittaessa lyhyt esimerkkikatkelma kysymykseen.",
  psykologia:
    "Lukion psykologian (LOPS 2021) yo-reaalikokeen tehtäviä: kognitio ja muisti, aivot ja oppiminen, kehitys, tunteet ja mielenterveys, tutkimusmenetelmät, sosiaalipsykologia ja persoonallisuus. Käytä soveltavia tilanne-esimerkkejä.",
};

function buildPrompt({ subjectLabel, subjectId, level, modules, weakModules, recentQuestions, count }) {
  const info = levelInfo(level);
  return [
    `Olet kokenut suomalainen lukion opettaja ja ylioppilaskokeen laatija aineessa ${subjectLabel}.`,
    `Laadi ${count} uutta monivalintaharjoitusta opiskelijalle, joka valmistautuu kevään 2027 ylioppilaskokeeseen.`,
    `Vaikeustaso ${info.level}/5 (${info.label}, arvosanatavoite ${info.grade}): ${info.prompt}.`,
    SUBJECT_GUIDANCE[subjectId] || "",
    modules.length ? `Osa-alueet (käytä täsmälleen näitä nimiä kentässä "module"): ${modules.join(", ")}.` : "",
    weakModules.length
      ? `Opiskelijan heikoimmat osa-alueet: ${weakModules.join(", ")}. Kohdista noin puolet tehtävistä niihin.`
      : "Jakaa tehtävät tasaisesti eri osa-alueille.",
    recentQuestions.length
      ? `Älä toista näitä opiskelijan jo tekemiä tehtäviä:\n${recentQuestions.map((q) => `- ${q}`).join("\n")}`
      : "",
    "",
    "Säännöt:",
    "- Jokaisessa tehtävässä on täsmälleen 4 vaihtoehtoa, joista tasan yksi on oikein.",
    "- Väärät vaihtoehdot ovat uskottavia, tyypillisiä virhekäsityksiä.",
    "- Selitys (2–4 virkettä) kertoo, miksi oikea vastaus on oikea ja mikä on yleisin virhe. Selityksen VIIMEINEN virke on muotoa \"Oikea vastaus on X.\", jossa X on A, B, C tai D.",
    "- Kirjoita selitys ensin ja päätä oikea vastaus selityksen perusteella.",
    "- Älä viittaa selityksessä vaihtoehtojen kirjaimiin muualla kuin viimeisessä virkkeessä (vaihtoehdot sekoitetaan näytettäessä); mainitse vaihtoehto sen sisällöllä.",
    "- Älä kirjoita vaihtoehtojen eteen kirjaimia.",
    "",
    'Palauta JSON: {"questions":[{"module":"…","question":"…","options":["A-teksti","B-teksti","C-teksti","D-teksti"],"explanation":"… Oikea vastaus on B."}]}',
  ]
    .filter(Boolean)
    .join("\n");
}

/** Siistii vaihtoehdon (poistaa "A) "-tyyppiset etuliitteet). */
function cleanOption(o) {
  return String(o ?? "")
    .replace(/^\s*[A-D][).:]\s+/, "")
    .trim();
}

/**
 * Luo uusia harjoitustehtäviä OpenAI:lla. Palauttaa tehtävät muodossa
 * { module, question, options, correctIndex, explanation }.
 */
export async function generatePracticeQuestions({
  subjectId,
  subjectLabel,
  level,
  modules = [],
  weakModules = [],
  recentQuestions = [],
  count = AI_SET_SIZE,
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("ai_not_configured");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55_000);
  let res;
  try {
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: PRACTICE_MODEL,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "user",
            content: buildPrompt({ subjectLabel, subjectId, level, modules, weakModules, recentQuestions, count }),
          },
        ],
      }),
    });
  } catch {
    throw new Error("ai_timeout");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    console.error("[practice-generator]", res.status, await res.text().catch(() => ""));
    throw new Error("ai_error");
  }

  const data = await res.json().catch(() => null);
  let parsed;
  try {
    parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
  } catch {
    throw new Error("ai_bad_json");
  }

  const allowedModules = new Set(modules);
  const out = [];
  for (const raw of Array.isArray(parsed?.questions) ? parsed.questions : []) {
    const q = {
      module: allowedModules.has(raw?.module) ? raw.module : modules[0] || "AI-tehtävä",
      question: String(raw?.question ?? "").trim(),
      options: Array.isArray(raw?.options) ? raw.options.map(cleanOption) : [],
      explanation: String(raw?.explanation ?? "").trim(),
      correctIndex: raw?.correctIndex ?? raw?.correct,
    };
    if (!q.question || q.options.length !== 4 || new Set(q.options).size !== 4 || !q.explanation) continue;
    if (!reconcileAnswer(q)) continue; // oikea vastaus johdetaan selityksen johtopäätöksestä
    // Näytetään selitys ilman kirjainviittausta, koska vaihtoehdot sekoitetaan näytettäessä.
    q.explanation = q.explanation
      .replace(/\s*Oikea vastaus on\s*\(?[A-D]\)?\.?\s*$/i, ` Oikea vastaus: ${q.options[q.correctIndex]}.`)
      .trim();
    out.push(q);
  }
  if (out.length === 0) throw new Error("ai_no_questions");
  return { questions: out.slice(0, count), model: PRACTICE_MODEL };
}
