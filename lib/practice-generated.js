import { adminFetch } from "./drip/supabase-admin.js";

export const AI_ID_PREFIX = "ai-";
/** Päiväkohtainen katto väärinkäytön estoon (≈ 50 settiä). */
export const DAILY_GENERATION_LIMIT = 400;

export function isGeneratedId(questionId) {
  return typeof questionId === "string" && questionId.startsWith(AI_ID_PREFIX);
}

export function rowToQuestion(row) {
  return {
    id: `${AI_ID_PREFIX}${row.id}`,
    subject: row.subject_id,
    module: row.module || "AI-tehtävä",
    question: row.question,
    options: row.options,
    correctIndex: row.correct_index,
    explanation: row.explanation,
    level: row.level,
    generated: true,
  };
}

const email = (e) => e.trim().toLowerCase();

export async function insertGeneratedQuestions({ userId, userEmail, subjectId, level, questions, model }) {
  const { data, error, status } = await adminFetch("practice_generated", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(
      questions.map((q) => ({
        user_id: userId || null,
        email: email(userEmail),
        subject_id: subjectId,
        level,
        module: q.module,
        question: q.question,
        options: q.options,
        correct_index: q.correctIndex,
        explanation: q.explanation,
        model,
      }))
    ),
  });
  if (error || status >= 400) throw new Error(error?.message || error || "insert_failed");
  return (data || []).map(rowToQuestion);
}

/** Yksi AI-tehtävä — vain sen omistajalle. */
export async function getGeneratedQuestion(userEmail, questionId) {
  if (!isGeneratedId(questionId)) return null;
  const id = questionId.slice(AI_ID_PREFIX.length);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await adminFetch(
    `practice_generated?id=eq.${id}&email=eq.${encodeURIComponent(email(userEmail))}&select=*&limit=1`
  );
  return Array.isArray(data) && data[0] ? rowToQuestion(data[0]) : null;
}

/** Käyttäjän AI-tehtävät aineessa, uusin ensin. */
export async function listGeneratedQuestions(userEmail, subjectId, limit = 200) {
  const { data, error } = await adminFetch(
    `practice_generated?email=eq.${encodeURIComponent(email(userEmail))}&subject_id=eq.${encodeURIComponent(subjectId)}&select=*&order=created_at.desc&limit=${limit}`
  );
  if (error) return [];
  return (data || []).map(rowToQuestion);
}

export async function countGeneratedToday(userEmail) {
  const since = new Date(Date.now() - 86400000).toISOString();
  const { data } = await adminFetch(
    `practice_generated?email=eq.${encodeURIComponent(email(userEmail))}&created_at=gte.${since}&select=id&limit=${DAILY_GENERATION_LIMIT + 1}`
  );
  return Array.isArray(data) ? data.length : 0;
}
