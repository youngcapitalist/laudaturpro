/**
 * Apuri tiiviisti kirjoitetuille tehtäväpankeille.
 * Rivi: [osa-alue, kysymys, [oikea, väärä, väärä, väärä], selitys]
 * Oikea vastaus kirjoitetaan aina ensimmäiseksi — PracticeView sekoittaa
 * vaihtoehtojen järjestyksen näytettäessä.
 */
export function buildQuestions(subject, idPrefix, rows) {
  return rows.map(([module, question, options, explanation], i) => ({
    id: `${idPrefix}-x${String(i + 1).padStart(2, "0")}`,
    subject,
    module,
    question,
    options,
    correctIndex: 0,
    explanation,
  }));
}
