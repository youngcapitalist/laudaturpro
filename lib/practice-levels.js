/** Harjoittelun vaikeustasot (AI-tehtävät). Taso 3 vastaa yo-kokeen keskitasoa. */
export const PRACTICE_LEVELS = [
  { level: 1, label: "Perusteet", grade: "A–B", prompt: "perustason tehtäviä: yksi käsite tai yksi laskuvaihe kerrallaan, selkeät vaihtoehdot" },
  { level: 2, label: "Helpohko", grade: "C", prompt: "helpohkoja yo-tehtäviä: tuttuja käsitteitä ja 1–2 vaiheen soveltamista" },
  { level: 3, label: "Yo-keskitaso", grade: "M", prompt: "tyypillisen yo-kokeen keskitason tehtäviä: soveltamista ja 2–3 vaiheen päättelyä" },
  { level: 4, label: "Vaativa", grade: "E", prompt: "vaativia yo-tehtäviä: useamman käsitteen yhdistämistä, monivaiheista päättelyä ja houkuttelevia vääriä vaihtoehtoja" },
  { level: 5, label: "Laudatur", grade: "L", prompt: "yo-kokeen vaikeimpia tehtäviä: syvää ymmärrystä, epätavallisia tilanteita ja hienovaraisia eroja vaihtoehtojen välillä" },
];

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 5;
export const DEFAULT_LEVEL = 3;

export function clampLevel(n) {
  const v = Number.parseInt(n, 10);
  if (!Number.isFinite(v)) return DEFAULT_LEVEL;
  return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, v));
}

export function levelInfo(n) {
  return PRACTICE_LEVELS[clampLevel(n) - 1];
}

/**
 * Suositustaso viimeisimmistä vastauksista (uusin ensin).
 * Alle 8 vastausta → yo-keskitaso. Mittari on viimeisten 30 vastauksen osumatarkkuus.
 */
export function suggestLevel(attempts) {
  const recent = (attempts || []).slice(0, 30);
  if (recent.length < 8) return { level: DEFAULT_LEVEL, accuracy: null, basedOn: recent.length };
  const accuracy = recent.filter((a) => a.correct).length / recent.length;
  const level = accuracy >= 0.9 ? 5 : accuracy >= 0.78 ? 4 : accuracy >= 0.6 ? 3 : accuracy >= 0.45 ? 2 : 1;
  return { level, accuracy, basedOn: recent.length };
}
