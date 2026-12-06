// Keeps the marked correct option consistent with the AI's own explanation.
//
// The model used to output "correct" BEFORE the explanation, i.e. it picked an answer
// before working the problem out, and the explanation often reached a different answer.
// Now the model explains first and ends with "Oikea vastaus on X."; the index is derived
// from that conclusion here.

const LETTERS = ["A", "B", "C", "D"];

function letterToIndex(v) {
  if (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 3) return v;
  const s = String(v ?? "").trim().toUpperCase().replace(/[^A-D]/g, "");
  return s.length === 1 ? LETTERS.indexOf(s) : null;
}

const norm = (s) => s.toLowerCase().replace(/[\s"'“”«»().,:;!?–-]+/g, " ").trim();

/** The answer the explanation itself concludes, e.g. "Oikea vastaus on B." (last mention wins). */
export function answerFromExplanation(explanation, options) {
  const re = /oikea\s+vastaus\s*(?:on)?\s*[:–-]?\s*(?:siis\s*)?(?:vaihtoehto\s*)?\(?\s*([A-D])\s*\)?(?![a-zåäö])/gi;
  let last = null;
  for (const m of explanation.matchAll(re)) last = LETTERS.indexOf(m[1].toUpperCase());
  if (last !== null) return last;

  const tail = explanation.match(/oikea\s+vastaus\s*(?:on)?\s*[:–-]?\s*([^\n]{1,160})/gi);
  if (!tail) return null;
  const phrase = norm(tail[tail.length - 1].replace(/oikea\s+vastaus\s*(?:on)?/i, ""));
  let best = null;
  options.forEach((o, i) => {
    const t = norm(String(o));
    if (t && phrase.startsWith(t) && (!best || t.length > best.len)) best = { i, len: t.length };
  });
  return best ? best.i : null;
}

/** Sets q[key] from the explanation's conclusion, else correctLetter, else the old index. */
export function reconcileAnswer(q, key = "correctIndex") {
  const options = Array.isArray(q.options) ? q.options.map(String) : [];
  if (options.length !== 4 || typeof q.explanation !== "string") return false;
  const idx =
    answerFromExplanation(q.explanation, options) ??
    letterToIndex(q.correctLetter ?? q.correctOption) ??
    letterToIndex(q[key]);
  if (idx === null) return false;
  q[key] = idx;
  delete q.correctLetter;
  delete q.correctOption;
  return true;
}
