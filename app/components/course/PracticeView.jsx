"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { levelInfo, clampLevel, MIN_LEVEL, MAX_LEVEL, DEFAULT_LEVEL } from "../../../lib/practice-levels";

const SESSION_SIZE = 8;

/** Fisher–Yates-sekoitus. */
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Setti: ensin tehtävät, joita ei ole vielä tehty, sitten jo tehdyt. */
function pickSessionQuestions(questions, answeredIds = []) {
  const done = new Set(answeredIds);
  const fresh = shuffleArray(questions.filter((q) => !done.has(q.id)));
  const old = shuffleArray(questions.filter((q) => done.has(q.id)));
  return [...fresh, ...old].slice(0, Math.min(SESSION_SIZE, questions.length));
}

/** Deterministinen sekoitus vaihtoehdoille — sama järjestys joka latauksella. */
function shuffledOrder(questionId, length) {
  let seed = 0;
  for (let i = 0; i < questionId.length; i++) seed = (seed * 31 + questionId.charCodeAt(i)) >>> 0;
  const order = [...Array(length).keys()];
  for (let i = length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function ProgressPill({ label, value, tone = "default" }) {
  const tones = {
    default: "bg-mist text-navy/75",
    good: "bg-emerald-100 text-emerald-800",
    warn: "bg-amber-100 text-amber-800",
  };
  return (
    <span className={`rounded-pill px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {label}: {value}
    </span>
  );
}

function ModuleBar({ module: mod }) {
  const pct = mod.answered > 0 ? Math.round((mod.correct / mod.answered) * 100) : null;
  return (
    <div className="flex items-center gap-3">
      <p className="w-44 shrink-0 truncate text-xs font-semibold text-navy/75">{mod.module}</p>
      <div className="h-2 flex-1 overflow-hidden rounded-pill bg-mist">
        <div
          className={`h-full rounded-pill transition-all ${pct == null ? "" : pct >= 70 ? "bg-emerald-500" : pct >= 40 ? "bg-amber-400" : "bg-red-400"}`}
          style={{ width: `${pct ?? 0}%` }}
        />
      </div>
      <p className="w-16 shrink-0 text-right text-xs text-navy/60">
        {mod.answered === 0 ? "—" : `${mod.correct}/${mod.answered}`}
      </p>
    </div>
  );
}

function QuestionCard({ question, onAnswered, initialState }) {
  const [chosen, setChosen] = useState(initialState?.chosenIndex ?? null);
  const [revealed, setRevealed] = useState(initialState != null);
  const [saving, setSaving] = useState(false);

  const order = useMemo(() => shuffledOrder(question.id, question.options.length), [question]);

  const answer = useCallback(
    async (originalIndex) => {
      if (revealed || saving) return;
      setSaving(true);
      setChosen(originalIndex);
      setRevealed(true);

      try {
        await fetch("/api/practice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subjectId: question.subject, questionId: question.id, chosenIndex: originalIndex }),
        });
      } catch {
        // Vastaus näytetään silti — tallennus voi epäonnistua hiljaisesti.
      }
      setSaving(false);
      onAnswered?.(question.id, originalIndex === question.correctIndex, originalIndex);
    },
    [question, revealed, saving, onAnswered]
  );

  const isCorrect = chosen === question.correctIndex;

  return (
    <article className="rounded-card border border-line bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">{question.module}</p>
        {question.generated && (
          <span className="rounded-pill bg-navy/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-navy/60">
            Taso {question.level} · {levelInfo(question.level).label}
          </span>
        )}
      </div>
      <h3 className="mt-2 font-heading text-lg font-bold text-navy">{question.question}</h3>

      <div className="mt-4 grid gap-2">
        {order.map((originalIndex) => {
          const isChosenOpt = chosen === originalIndex;
          const isCorrectOpt = originalIndex === question.correctIndex;
          let cls = "border-line bg-white hover:border-navy/40";
          if (revealed) {
            if (isCorrectOpt) cls = "border-emerald-500 bg-emerald-50";
            else if (isChosenOpt) cls = "border-red-400 bg-red-50";
            else cls = "border-line bg-white opacity-60";
          }
          return (
            <button
              key={originalIndex}
              type="button"
              disabled={revealed}
              onClick={() => answer(originalIndex)}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-medium text-navy transition ${cls}`}
            >
              {question.options[originalIndex]}
              {revealed && isCorrectOpt && <span className="ml-2 font-bold text-emerald-700">✓</span>}
              {revealed && isChosenOpt && !isCorrectOpt && <span className="ml-2 font-bold text-red-600">✗</span>}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
          <p className="font-bold">{isCorrect ? "Oikein!" : "Ei aivan — katso selitys:"}</p>
          <p className="mt-1">{question.explanation}</p>
        </div>
      )}
    </article>
  );
}

function SessionCompleteCard({ title, body, primaryLabel, onPrimary, secondaryLabel, onSecondary }) {
  return (
    <div className="rounded-card border border-emerald-200 bg-emerald-50 p-6 text-center">
      <p className="font-heading text-lg font-bold text-emerald-900">{title}</p>
      {body && <p className="mt-2 text-sm leading-relaxed text-emerald-800">{body}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onPrimary} className="rounded-pill bg-navy px-5 py-2.5 text-sm font-bold text-gold">
          {primaryLabel}
        </button>
        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="rounded-pill border border-navy/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}

const AI_ERRORS = {
  daily_limit: "Päivän tehtäväkiintiö täyttyi. Jatka huomenna tai kertaa vanhoja tehtäviä.",
  ai_not_configured: "Uusia tehtäviä ei voi juuri nyt luoda. Yritä hetken päästä uudelleen.",
};

function LevelPanel({ level, suggested, onChange, onGenerate, busy }) {
  const info = levelInfo(level);
  return (
    <section className="rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Vaikeustaso</p>
          <p className="mt-1 font-heading text-lg font-bold text-navy">
            {info.level}/5 · {info.label}{" "}
            <span className="text-sm font-semibold text-navy/55">(tavoite {info.grade})</span>
          </p>
          {suggested && (
            <p className="mt-0.5 text-xs text-navy/55">
              {suggested.accuracy == null
                ? "Taso tarkentuu automaattisesti, kun olet vastannut muutamaan tehtävään."
                : `Suositus tulostesi perusteella: taso ${suggested.level} (${Math.round(suggested.accuracy * 100)} % oikein viimeisistä ${suggested.basedOn}).`}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy || level <= MIN_LEVEL}
            onClick={() => onChange(level - 1)}
            className="rounded-pill border border-navy/20 bg-white px-4 py-2 text-xs font-bold text-navy disabled:opacity-40"
          >
            − Helpompi
          </button>
          <button
            type="button"
            disabled={busy || level >= MAX_LEVEL}
            onClick={() => onChange(level + 1)}
            className="rounded-pill border border-navy/20 bg-white px-4 py-2 text-xs font-bold text-navy disabled:opacity-40"
          >
            Vaikeampi +
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onGenerate}
            className="rounded-pill bg-navy px-4 py-2 text-xs font-bold text-gold disabled:opacity-50"
          >
            Uusi setti tällä tasolla
          </button>
        </div>
      </div>
    </section>
  );
}

export function PracticeView({ subjectId, questions, startInReview = false, startWithAi = false }) {
  const [progress, setProgress] = useState(null);
  const [sessionNumber, setSessionNumber] = useState(1);
  /** @type {"practice"|"review"|"between"|"loading"|"error"} */
  const [phase, setPhase] = useState("practice");
  // Ensimmäinen render on deterministinen (sama palvelimella ja selaimessa), arvonta tehdään vasta selaimessa.
  const [sessionQuestions, setSessionQuestions] = useState(() => questions.slice(0, SESSION_SIZE));
  const [reviewQuestions, setReviewQuestions] = useState([]);
  const [sessionAnswers, setSessionAnswers] = useState({});
  const [answeredIds, setAnsweredIds] = useState([]);
  const [level, setLevelState] = useState(DEFAULT_LEVEL);
  const [aiError, setAiError] = useState(null);
  const [sessionIsAi, setSessionIsAi] = useState(false);
  const initialisedRef = useRef(false);
  const answeredInSessionRef = useRef(false);
  const pendingAiRef = useRef([]);
  const prefetchRef = useRef(null); // { level, promise }
  const levelKey = `lp-level:${subjectId}`;

  const freshBankCount = useMemo(() => {
    const done = new Set(answeredIds);
    return questions.filter((q) => !done.has(q.id)).length;
  }, [questions, answeredIds]);

  const fetchAiSet = useCallback(
    async (lvl) => {
      const res = await fetch("/api/practice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId, level: lvl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(data.error || "generate_failed");
      }
      return data.questions;
    },
    [subjectId]
  );

  const startAiSession = useCallback(
    async (lvl) => {
      setAiError(null);
      setReviewQuestions([]);
      setSessionAnswers({});
      answeredInSessionRef.current = false;

      // 1) aiemmin luodut, tekemättömät  2) esiladattu setti  3) uusi luonti
      if (pendingAiRef.current.length > 0) {
        const set = pendingAiRef.current.slice(0, SESSION_SIZE);
        pendingAiRef.current = pendingAiRef.current.slice(SESSION_SIZE);
        setSessionQuestions(set);
        setSessionIsAi(true);
        setPhase("practice");
        return;
      }
      setPhase("loading");
      try {
        const pre = prefetchRef.current;
        prefetchRef.current = null;
        const set = pre && pre.level === lvl ? await pre.promise.catch(() => fetchAiSet(lvl)) : await fetchAiSet(lvl);
        setSessionQuestions(set);
        setSessionIsAi(true);
        setPhase("practice");
      } catch (e) {
        setAiError(AI_ERRORS[e.message] || "Uusien tehtävien luonti epäonnistui. Yritä uudelleen.");
        setPhase("error");
      }
    },
    [fetchAiSet]
  );

  const setLevel = useCallback(
    (n) => {
      const v = clampLevel(n);
      setLevelState(v);
      try {
        localStorage.setItem(levelKey, String(v));
      } catch {
        // ei tallennusta
      }
      // Tasoa vaihdettaessa vanhat esiladatut/odottavat setit eivät enää kelpaa.
      pendingAiRef.current = [];
      prefetchRef.current = null;
    },
    [levelKey]
  );

  useEffect(() => {
    let cancelled = false;
    setSessionQuestions(pickSessionQuestions(questions));
    let storedLevel = null;
    try {
      storedLevel = localStorage.getItem(levelKey);
    } catch {
      // ei tallennettua tasoa
    }
    if (storedLevel) setLevelState(clampLevel(storedLevel));

    fetch(`/api/practice?subjectId=${encodeURIComponent(subjectId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.progress) return;
        const p = data.progress;
        setProgress(p);
        const ids = p.answeredIds ?? [];
        setAnsweredIds(ids);
        pendingAiRef.current = Array.isArray(data.pendingGenerated) ? data.pendingGenerated : [];
        const lvl = storedLevel ? clampLevel(storedLevel) : p.suggested?.level ?? DEFAULT_LEVEL;
        if (!storedLevel) setLevelState(lvl);

        if (!initialisedRef.current) {
          initialisedRef.current = true;
          const queue = new Set(p.reviewQueue ?? []);
          const fresh = questions.filter((q) => !ids.includes(q.id));
          if (startInReview && queue.size > 0) {
            setReviewQuestions(questions.filter((q) => queue.has(q.id)));
            setSessionAnswers({});
            setPhase("review");
          } else if (!answeredInSessionRef.current && (startWithAi || fresh.length === 0)) {
            startAiSession(lvl);
          } else if (!answeredInSessionRef.current) {
            setSessionQuestions(pickSessionQuestions(questions, ids));
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId]);

  const handleAnswered = useCallback((questionId, correct, chosenIndex) => {
    answeredInSessionRef.current = true;
    setSessionAnswers((prev) => ({ ...prev, [questionId]: { correct, chosenIndex } }));
    setAnsweredIds((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
    setProgress((prev) => {
      if (!prev) return prev;
      const isAi = questionId.startsWith("ai-");
      const reviewQueue = isAi
        ? prev.reviewQueue
        : correct
          ? prev.reviewQueue.filter((id) => id !== questionId)
          : prev.reviewQueue.includes(questionId)
            ? prev.reviewQueue
            : [...prev.reviewQueue, questionId];
      return { ...prev, reviewQueue, totalDone: (prev.totalDone ?? 0) + 1 };
    });
  }, []);

  const activeQuestions = phase === "review" ? reviewQuestions : sessionQuestions;
  const sessionTotal = activeQuestions.length;
  const sessionAnswered = activeQuestions.filter((q) => sessionAnswers[q.id]).length;
  const sessionCorrect = activeQuestions.filter((q) => sessionAnswers[q.id]?.correct).length;
  const sessionComplete = sessionTotal > 0 && sessionAnswered === sessionTotal;

  // Esiladataan seuraava AI-setti, kun puolet nykyisestä on tehty → ei odotusta.
  useEffect(() => {
    const aiNext = sessionIsAi || freshBankCount === 0;
    if (phase !== "practice" || !aiNext || sessionAnswered < 4 || prefetchRef.current) return;
    if (pendingAiRef.current.length > 0) return;
    const promise = fetchAiSet(level);
    promise.catch(() => {});
    prefetchRef.current = { level, promise };
  }, [phase, sessionIsAi, freshBankCount, sessionAnswered, level, fetchAiSet]);

  const practiceWrong = useMemo(
    () => sessionQuestions.filter((q) => sessionAnswers[q.id] && !sessionAnswers[q.id].correct),
    [sessionQuestions, sessionAnswers]
  );

  const reviewStillWrong = useMemo(
    () => reviewQuestions.filter((q) => sessionAnswers[q.id] && !sessionAnswers[q.id].correct),
    [reviewQuestions, sessionAnswers]
  );

  const reviewAllCorrect = phase === "review" && sessionComplete && reviewStillWrong.length === 0;

  useEffect(() => {
    if (!sessionComplete) return;
    if (phase === "practice" || phase === "review") {
      setPhase("between");
    }
  }, [sessionComplete, phase]);

  function startNewSession() {
    setSessionNumber((n) => n + 1);
    if (freshBankCount === 0) {
      startAiSession(level);
      return;
    }
    setSessionQuestions(pickSessionQuestions(questions, answeredIds));
    setSessionIsAi(false);
    setReviewQuestions([]);
    setSessionAnswers({});
    setPhase("practice");
  }

  function startReview(wrongList) {
    setReviewQuestions(wrongList);
    setSessionAnswers({});
    setPhase("review");
  }

  const nextLabel = freshBankCount > 0 ? "Uusi setti (8 tehtävää)" : `Uusi setti (${levelInfo(level).label})`;
  const reviewSet = useMemo(() => new Set(progress?.reviewQueue ?? []), [progress]);
  const showGlobalReviewBanner = reviewSet.size > 0 && phase === "practice" && sessionAnswered === 0;

  return (
    <div className="space-y-6">
      <section className="rounded-card border border-line bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-bold text-navy">Edistymisesi</h2>
          <div className="flex flex-wrap gap-2">
            {progress && (
              <>
                <ProgressPill label="Tehty" value={`${progress.totalDone ?? progress.answered} tehtävää`} />
                <ProgressPill label="Valmiit tehtävät" value={`${Math.min(answeredIds.filter((id) => !id.startsWith("ai-")).length, progress.total)}/${progress.total}`} />
                {progress.accuracy != null && (
                  <ProgressPill
                    label="Osumatarkkuus"
                    value={`${Math.round(progress.accuracy * 100)} %`}
                    tone={progress.accuracy >= 0.7 ? "good" : "warn"}
                  />
                )}
              </>
            )}
            {(phase === "practice" || phase === "review") && sessionTotal > 0 && (
              <ProgressPill
                label={phase === "review" ? "Kertaus" : `Setti ${sessionNumber}`}
                value={`${sessionAnswered}/${sessionTotal}`}
                tone="good"
              />
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-navy/60">
          Tehtävät eivät lopu: uusia settejä tulee rajattomasti tasosi ja heikoimpien osa-alueidesi mukaan.
        </p>

        {progress?.modules?.length > 0 && (
          <div className="mt-4 space-y-2">
            {progress.modules.map((m) => (
              <ModuleBar key={m.module} module={m} />
            ))}
          </div>
        )}
      </section>

      <LevelPanel
        level={level}
        suggested={progress?.suggested}
        onChange={setLevel}
        onGenerate={() => {
          setSessionNumber((n) => n + 1);
          pendingAiRef.current = [];
          startAiSession(level);
        }}
        busy={phase === "loading"}
      />

      {showGlobalReviewBanner && (
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Kertausjonossa {reviewSet.size} tehtävää aiemmista yrityksistä.
          </p>
          <button
            type="button"
            onClick={() => {
              const toReview = questions.filter((q) => reviewSet.has(q.id));
              startReview(toReview);
            }}
            className="rounded-pill bg-navy px-4 py-2 text-xs font-bold text-gold"
          >
            Kertaa jonossa olevat
          </button>
        </div>
      )}

      {phase === "loading" && (
        <div className="rounded-card border border-gold/40 bg-white p-8 text-center shadow-card">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gold/30 border-t-gold" aria-hidden />
          <p className="mt-4 font-heading font-bold text-navy">
            Laaditaan 8 uutta tehtävää: {levelInfo(level).label}
          </p>
          <p className="mt-1 text-sm text-navy/60">
            Painotus heikoimpiin osa-alueisiisi{progress?.weakModules?.length ? ` (${progress.weakModules.join(", ")})` : ""}. Noin 15–30 sekuntia.
          </p>
        </div>
      )}

      {phase === "error" && (
        <div className="rounded-card border border-red-200 bg-red-50 p-6 text-center">
          <p className="font-semibold text-red-800">{aiError}</p>
          <button
            type="button"
            onClick={() => startAiSession(level)}
            className="mt-4 rounded-pill bg-navy px-5 py-2.5 text-sm font-bold text-gold"
          >
            Yritä uudelleen
          </button>
        </div>
      )}

      {phase === "between" && practiceWrong.length > 0 && sessionComplete && reviewQuestions.length === 0 && (
        <SessionCompleteCard
          title={`Setti ${sessionNumber} valmis: ${sessionCorrect}/${sessionTotal} oikein`}
          body={`${practiceWrong.length} tehtävää meni väärin. Kertaa ne ensin, sitten voit aloittaa uuden setin.`}
          primaryLabel={`Kertaa väärät (${practiceWrong.length})`}
          onPrimary={() => startReview(practiceWrong)}
          secondaryLabel={`Ohita kertaus → ${nextLabel}`}
          onSecondary={startNewSession}
        />
      )}

      {phase === "between" && reviewAllCorrect && (
        <SessionCompleteCard
          title="Kertaus valmis, hienoa!"
          body="Kaikki väärin menneet on nyt tehty oikein. Jatketaanko?"
          primaryLabel={nextLabel}
          onPrimary={startNewSession}
        />
      )}

      {phase === "between" && practiceWrong.length === 0 && reviewQuestions.length === 0 && sessionComplete && (
        <SessionCompleteCard
          title={`Loistavaa! ${sessionCorrect}/${sessionTotal} oikein`}
          body={
            level < MAX_LEVEL
              ? "Kaikki oikein. Voit nostaa vaikeustasoa yllä tai jatkaa samalla tasolla."
              : "Kaikki oikein vaikeimmalla tasolla. Laudatur-vauhtia!"
          }
          primaryLabel={nextLabel}
          onPrimary={startNewSession}
          secondaryLabel={level < MAX_LEVEL ? "Vaikeampi setti" : null}
          onSecondary={
            level < MAX_LEVEL
              ? () => {
                  const next = level + 1;
                  setLevel(next);
                  setSessionNumber((n) => n + 1);
                  startAiSession(next);
                }
              : null
          }
        />
      )}

      {phase === "between" && sessionComplete && reviewStillWrong.length > 0 && reviewQuestions.length > 0 && (
        <SessionCompleteCard
          title={`Kertauksessa ${reviewStillWrong.length} vielä väärin`}
          body="Yritä uudelleen tai aloita silti uusi setti. Väärät jäävät kertausjonoon."
          primaryLabel={`Jatka kertausta (${reviewStillWrong.length})`}
          onPrimary={() => startReview(reviewStillWrong)}
          secondaryLabel={nextLabel}
          onSecondary={startNewSession}
        />
      )}

      {(phase === "practice" || phase === "review") && (
        <>
          {phase === "review" && (
            <div className="rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              Kertaustila: {sessionCorrect}/{sessionAnswered} oikein · {sessionTotal - sessionAnswered} jäljellä
            </div>
          )}

          <div className="space-y-4">
            {activeQuestions.map((q) => (
              <QuestionCard
                key={`${phase}-${sessionNumber}-${q.id}`}
                question={q}
                onAnswered={handleAnswered}
                initialState={sessionAnswers[q.id] ?? null}
              />
            ))}
          </div>
        </>
      )}

      <div className="rounded-card border border-line bg-mist/50 p-5 text-sm text-navy/75">
        Jäikö jokin epäselväksi?{" "}
        <Link href={`/kurssi/${subjectId}/chat`} className="font-bold text-navy underline">
          Kysy AI-professorilta, joka selittää ja tekee lisää harjoituksia →
        </Link>
      </div>
    </div>
  );
}
