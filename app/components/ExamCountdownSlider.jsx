"use client";

import { useEffect, useRef, useState } from "react";
import { EXAM_SEASON_LABEL, SUBJECT_EXAM_DATES } from "../../lib/yo-exam-dates";
import { PROFESSOR_GROUPS } from "../../lib/professors";

const ROLE_BY_ID = Object.fromEntries(PROFESSOR_GROUPS.flatMap((g) => g.professors).map((p) => [p.id, p.role]));

// Klo 9.00 Suomen aikaa: kesäaika (+03) maaliskuun viimeisestä sunnuntaista lokakuun viimeiseen.
function examStart(date) {
  const [y, mo, d] = date.split("-").map(Number);
  const lastSunday = (month) => {
    const last = new Date(Date.UTC(y, month, 0));
    return last.getUTCDate() - last.getUTCDay();
  };
  const summer = (mo > 3 && mo < 10) || (mo === 3 && d >= lastSunday(3)) || (mo === 10 && d < lastSunday(10));
  return new Date(`${date}T09:00:00${summer ? "+03:00" : "+02:00"}`);
}

function upcoming(now) {
  return Object.entries(SUBJECT_EXAM_DATES)
    .flatMap(([id, list]) => list.map((e) => ({ id, ...e, start: examStart(e.date) })))
    .filter((e) => e.start > now)
    .sort((a, b) => a.start - b.start);
}

function split(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) };
}

export function ExamCountdownSlider() {
  // Lasketaan vasta selaimessa, ettei staattinen etusivu näytä build-hetken lukuja.
  const [now, setNow] = useState(null);
  const trackRef = useRef(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const t = setInterval(() => {
      if (pausedRef.current || !el.firstElementChild) return;
      const step = el.firstElementChild.getBoundingClientRect().width + 16;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step, behavior: "smooth" });
    }, 3500);
    return () => clearInterval(t);
  }, [now === null]);

  if (!now) return <div className="h-[188px] bg-navy" aria-hidden />;
  const exams = upcoming(now);
  if (exams.length === 0) return null;

  const scrollBy = (dir) => {
    const el = trackRef.current;
    const step = (el?.firstElementChild?.getBoundingClientRect().width || 240) + 16;
    el?.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="bg-navy py-8 text-white">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-wider text-gold">Koepäivälaskuri</p>
            <h2 className="mt-1 font-heading text-xl font-extrabold md:text-2xl">{EXAM_SEASON_LABEL}: aikaa jäljellä</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => scrollBy(-1)} aria-label="Edellinen" className="h-9 w-9 rounded-full border border-white/20 hover:bg-white/10">‹</button>
            <button type="button" onClick={() => scrollBy(1)} aria-label="Seuraava" className="h-9 w-9 rounded-full border border-white/20 hover:bg-white/10">›</button>
          </div>
        </div>

        <div
          ref={trackRef}
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
          onTouchStart={() => (pausedRef.current = true)}
          className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {exams.map((e) => {
            const { d, h, m } = split(e.start - now);
            return (
              <div
                key={`${e.id}-${e.date}-${e.label}`}
                className="w-[70%] shrink-0 snap-start rounded-xl border border-gold/30 bg-white/5 p-4 sm:w-[240px]"
              >
                <p className="text-sm font-semibold text-white">{ROLE_BY_ID[e.id] ?? e.id}</p>
                <p className="text-xs text-white/60">
                  {e.label} · {e.start.toLocaleDateString("fi-FI", { weekday: "short", day: "numeric", month: "numeric" })}
                </p>
                <p className="mt-3 font-heading text-3xl font-extrabold tabular-nums text-gold">
                  {d} <span className="text-base font-bold text-gold/80">pv</span> {h}{" "}
                  <span className="text-base font-bold text-gold/80">h</span> {m}{" "}
                  <span className="text-base font-bold text-gold/80">min</span>
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-white/45">YTL:n alustavat koepäivät · kokeet alkavat klo 9.00</p>
      </div>
    </section>
  );
}
