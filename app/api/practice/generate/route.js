import { createClient } from "../../../../lib/supabase/server";
import { canAccessSubject, getProfessorById } from "../../../../lib/access";
import { listAttempts, computeProgress } from "../../../../lib/practice-progress";
import { practiceModules } from "../../../../lib/practice-questions";
import { generatePracticeQuestions, AI_SET_SIZE } from "../../../../lib/practice-generator";
import {
  insertGeneratedQuestions,
  listGeneratedQuestions,
  countGeneratedToday,
  DAILY_GENERATION_LIMIT,
} from "../../../../lib/practice-generated";
import { clampLevel } from "../../../../lib/practice-levels";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Luo uuden AI-harjoitussetin opiskelijan tasolle ja heikoimpiin osa-alueisiin. */
export async function POST(request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return Response.json({ error: "unauthorized" }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const subjectId = typeof body?.subjectId === "string" ? body.subjectId.trim() : "";
  const professor = getProfessorById(subjectId);
  if (!professor) return Response.json({ error: "invalid_subject" }, { status: 400 });

  const allowed = await canAccessSubject(user.email, subjectId);
  if (!allowed) return Response.json({ error: "forbidden" }, { status: 403 });

  if ((await countGeneratedToday(user.email)) >= DAILY_GENERATION_LIMIT) {
    return Response.json({ error: "daily_limit" }, { status: 429 });
  }

  const [attempts, previous] = await Promise.all([
    listAttempts(user.email, subjectId).catch(() => []),
    listGeneratedQuestions(user.email, subjectId, 40),
  ]);
  const progress = computeProgress(subjectId, attempts);
  const level = body?.level != null ? clampLevel(body.level) : progress.suggested.level;

  try {
    const { questions, model } = await generatePracticeQuestions({
      subjectId,
      subjectLabel: professor.role,
      level,
      modules: practiceModules(subjectId),
      weakModules: progress.weakModules,
      recentQuestions: previous.slice(0, 25).map((q) => q.question.slice(0, 140)),
      count: AI_SET_SIZE,
    });
    const saved = await insertGeneratedQuestions({
      userId: user.id,
      userEmail: user.email,
      subjectId,
      level,
      questions,
      model,
    });
    return Response.json({ ok: true, level, questions: saved });
  } catch (e) {
    const msg = e?.message || "generate_failed";
    console.error("[practice/generate]", msg);
    const status = msg === "ai_not_configured" ? 503 : msg.startsWith("ai_") ? 502 : 500;
    return Response.json({ error: msg.startsWith("ai_") ? msg : "generate_failed" }, { status });
  }
}
