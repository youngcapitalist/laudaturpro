import { nextExamForSubject, daysUntilExam } from "./yo-exam-dates.js";
import { getHarkkakoeTasks } from "./exam-content.js";
import { levelInfo } from "./practice-levels.js";

/**
 * Yksi selkeä "seuraava askel" per aine — opiskelijan ei tarvitse miettiä,
 * mistä aloittaa. Järjestys: aloita → kertaa väärät → uudet tehtävät →
 * harkkakoe → AI-professori.
 */
export function nextStepForSubject(subjectId, progress, submissions = []) {
  const base = `/kurssi/${subjectId}`;
  const answered = progress?.answered ?? 0;
  const total = progress?.total ?? 0;
  const review = progress?.reviewQueue?.length ?? 0;
  const examTasks = getHarkkakoeTasks(subjectId);
  const doneTaskIds = new Set(submissions.map((s) => s.taskId));
  const openTask = examTasks.find((t) => !doneTaskIds.has(t.id)) || null;

  if (total > 0 && answered === 0) {
    return {
      kind: "start",
      title: "Aloita ensimmäisellä setillä",
      body: `8 yo-tason tehtävää selityksineen, noin 10 minuuttia. Uusia tehtäviä tulee rajattomasti tasosi mukaan.`,
      cta: "Aloita harjoittelu",
      href: `${base}/harjoittele`,
    };
  }
  if (review > 0) {
    return {
      kind: "review",
      title: `Kertaa ${review} väärin mennyttä`,
      body: "Väärät vastaukset ovat kertausjonossa. Kun ne menevät oikein, ne poistuvat jonosta.",
      cta: "Kertaa nyt",
      href: `${base}/harjoittele?kertaa=1`,
    };
  }
  if (answered < total) {
    return {
      kind: "continue",
      title: "Jatka harjoittelua",
      body: `Seuraava setti poimii tehtäviä, joita et ole vielä nähnyt. Uusia tehtäviä tulee rajattomasti tasosi mukaan.`,
      cta: "Jatka harjoittelua",
      href: `${base}/harjoittele`,
    };
  }
  if (openTask && (progress?.aiAnswered ?? 0) === 0) {
    return {
      kind: "exam",
      title: `Harkkakoe: ${openTask.title}`,
      body: `Kirjoita vastaus yo-tyyliin. Saat pisteet (max ${openTask.maxPoints} p) ja palautteen heti.`,
      cta: "Avaa harkkakoe",
      href: `${base}/harkkakoe`,
    };
  }
  const lvl = levelInfo(progress?.suggested?.level);
  const weak = progress?.weakModules?.length ? ` Painotus: ${progress.weakModules.slice(0, 2).join(", ")}.` : "";
  return {
    kind: "ai",
    title: `Uusi setti: ${lvl.label} (tavoite ${lvl.grade})`,
    body: `Tehtävät laaditaan tulostesi perusteella. Voit helpottaa tai vaikeuttaa tasoa.${weak}`,
    cta: "Jatka harjoittelua",
    href: `${base}/harjoittele?ai=1`,
  };
}

/** Aineet koepäivän mukaan, lähin ensin. */
export function subjectsByExamDate(subjectIds) {
  return [...subjectIds].sort((a, b) => (daysUntilExam(a) ?? 9999) - (daysUntilExam(b) ?? 9999));
}

export function examInfo(subjectId) {
  const exam = nextExamForSubject(subjectId);
  if (!exam) return null;
  return { label: exam.label, date: exam.date, daysLeft: daysUntilExam(subjectId) };
}
