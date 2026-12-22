import { adminFetch } from "./drip/supabase-admin.js";

/** Sallitut tapahtumat — pidetään lista lyhyenä, jotta loki pysyy luettavana. */
export const ACTIVITY_EVENTS = new Set(["view", "practice_answer", "exam_submit", "exam_graded", "chat_message"]);

/**
 * Kirjaa käyttäjän tapahtuma. Ei koskaan heitä virhettä: seuranta ei saa
 * kaataa itse sovellusta (esim. jos taulua ei vielä ole luotu).
 */
export async function logActivity({ userId, email, event, subjectId = null, path = null, meta = null }) {
  if (!email || !ACTIVITY_EVENTS.has(event)) return;
  try {
    await adminFetch("laudatur_activity", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        user_id: userId || null,
        email: email.trim().toLowerCase(),
        event,
        subject_id: subjectId,
        path: path ? String(path).slice(0, 200) : null,
        meta,
      }),
    });
  } catch {
    // Hiljaa ohi.
  }
}

/** /kurssi/<aine>/... → aine-ID. */
export function subjectFromPath(path) {
  const m = typeof path === "string" ? path.match(/^\/kurssi\/([a-z-]+)/) : null;
  return m ? m[1] : null;
}
