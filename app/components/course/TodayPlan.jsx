import Link from "next/link";
import { upcomingExamsForSubjects, EXAM_SEASON_LABEL } from "../../../lib/yo-exam-dates";

function shortDate(iso) {
  return new Date(`${iso}T09:00:00+03:00`).toLocaleDateString("fi-FI", { day: "numeric", month: "numeric" });
}

function ProgressLine({ progress }) {
  if (!progress || progress.total === 0) return null;
  const done = progress.totalDone ?? progress.answered;
  // Palkki kuvaa matkaa kohti seuraavaa 50 tehtävän virstanpylvästä, koska tehtävät eivät lopu.
  const milestone = Math.max(50, Math.ceil((done + 1) / 50) * 50);
  const pct = Math.round((done / milestone) * 100);
  return (
    <div className="mt-3">
      <div className="flex justify-between text-[11px] font-semibold text-navy/55">
        <span>
          {done} tehtävää tehty · tavoite {milestone} · uusia rajattomasti
        </span>
        {progress.accuracy != null && <span>{Math.round(progress.accuracy * 100)} % oikein</span>}
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-pill bg-mist">
        <div className="h-full rounded-pill bg-gold" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Ensikäynti: yksi selkeä aloituspolku ennen kuin mitään on tehty. */
export function StartHereBanner({ first, firstName }) {
  return (
    <section className="mt-8 rounded-card border-2 border-gold bg-white p-6 shadow-card md:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Aloita tästä</p>
      <h2 className="mt-2 font-heading text-2xl font-extrabold text-navy">
        {firstName ? `${firstName}, näin pääset vauhtiin` : "Näin pääset vauhtiin"} — 15 minuuttia
      </h2>
      <ol className="mt-5 grid gap-3 md:grid-cols-3">
        <li className="rounded-xl bg-mist/60 p-4">
          <p className="font-heading text-sm font-bold text-navy">1. Tee ensimmäinen setti</p>
          <p className="mt-1 text-sm text-navy/70">
            {first.role}: 8 tehtävää, ja jokaisen jälkeen selitys. Tämä koe on sinulla ensimmäisenä.
          </p>
        </li>
        <li className="rounded-xl bg-mist/60 p-4">
          <p className="font-heading text-sm font-bold text-navy">2. Kirjoita yksi harkkakoevastaus</p>
          <p className="mt-1 text-sm text-navy/70">Saat pisteet ja palautteen heti, kuten yo-kokeen arvostelussa.</p>
        </li>
        <li className="rounded-xl bg-mist/60 p-4">
          <p className="font-heading text-sm font-bold text-navy">3. Kysy professorilta</p>
          <p className="mt-1 text-sm text-navy/70">Jäikö jokin epäselväksi? AI-professori selittää ja tekee lisää tehtäviä.</p>
        </li>
      </ol>
      <Link
        href={`/kurssi/${first.subjectId}/harjoittele`}
        className="mt-6 inline-flex rounded-pill bg-navy px-6 py-3 text-sm font-bold text-gold shadow-card hover:bg-navy-light"
      >
        Aloita: {first.role} →
      </Link>
    </section>
  );
}

/** Jokaiselle omalle aineelle koepäivä + yksi seuraava askel. */
export function TodayPlan({ items }) {
  if (!items?.length) return null;
  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-navy">Seuraava askel tänään</h2>
        <p className="text-xs text-navy/55">{EXAM_SEASON_LABEL} · kokeet alkavat klo 9.00</p>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const exams = upcomingExamsForSubjects([item.subjectId]);
          return (
            <article
              key={item.subjectId}
              className="flex flex-col rounded-card border border-line bg-white p-5 shadow-card"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent || "from-navy to-navy-dark"} font-heading text-sm font-bold text-white`}
                >
                  {item.initials || item.role.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/kurssi/${item.subjectId}`} className="font-heading font-bold text-navy hover:underline">
                    {item.role}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {exams.map((e) => (
                      <span
                        key={e.date}
                        className="rounded-pill bg-navy px-2.5 py-0.5 text-[11px] font-semibold text-gold"
                      >
                        {e.daysLeft} pv · {e.label} {shortDate(e.date)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex-1 rounded-xl bg-gold/10 p-4">
                <p className="font-heading text-sm font-bold text-navy">{item.step.title}</p>
                <p className="mt-1 text-sm text-navy/70">{item.step.body}</p>
              </div>

              <ProgressLine progress={item.progress} />

              <Link
                href={item.step.href}
                className="mt-4 inline-flex justify-center rounded-pill bg-navy px-5 py-2.5 text-sm font-bold text-gold hover:bg-navy-light"
              >
                {item.step.cta} →
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
