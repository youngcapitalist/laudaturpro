import Link from "next/link";
import { requireAdmin } from "../../../lib/require-admin";
import { listCustomerActivity } from "../../../lib/customer-activity";

export const dynamic = "force-dynamic";
export const metadata = { title: "Asiakkaiden aktiivisuus | LaudaturPro Admin" };

function fmt(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fi-FI", {
    timeZone: "Europe/Helsinki",
    day: "numeric",
    month: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function daysAgo(iso) {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl bg-mist/60 px-3 py-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-navy/50">{label}</p>
      <p className="font-heading text-lg font-bold text-navy">{value}</p>
      {sub && <p className="text-[11px] text-navy/55">{sub}</p>}
    </div>
  );
}

export default async function AdminAktiivisuusPage() {
  await requireAdmin();
  const { customers, activityTableMissing } = await listCustomerActivity();

  return (
    <main className="min-h-screen bg-slate-wash">
      <div className="border-b border-line bg-white">
        <div className="mx-auto max-w-site px-6 py-4 md:px-8">
          <Link href="/kurssi" className="text-xs font-semibold text-navy/50 hover:text-navy">
            ← Takaisin kurssille
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy">Asiakkaiden aktiivisuus</h1>
          <p className="mt-1 text-sm text-navy/65">
            Jokainen ostaja: viimeksi nähty, avatut sivut, harjoitukset, harkkakokeet ja AI-chat.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-site space-y-4 px-6 py-8 md:px-8">
        {activityTableMissing && (
          <div className="rounded-card border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Sivunäyttöjen taulu <code>laudatur_activity</code> puuttuu vielä. Aja{" "}
            <code>supabase/laudatur_activity.sql</code> Supabasen SQL Editorissa. Muut luvut näkyvät jo nyt.
          </div>
        )}

        {customers.length === 0 && <p className="text-sm text-navy/60">Ei ostajia.</p>}

        {customers.map((c) => {
          const seenDays = daysAgo(c.lastSeenAt);
          const idle = c.practiceCount === 0 && c.exams.length === 0 && c.chatCount === 0;
          return (
            <article key={c.email} className="rounded-card border border-line bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-lg font-bold text-navy">{c.name || c.email}</p>
                  <p className="text-xs text-navy/55">{c.email}</p>
                  <p className="mt-1 text-xs text-navy/65">
                    {c.purchases.map((p) => `${p.product_name || p.product_id} · ${p.price_eur ?? "?"} € · ostettu ${fmt(p.created_at)}`).join(" | ")}
                  </p>
                </div>
                <span
                  className={`rounded-pill px-3 py-1 text-xs font-bold ${
                    seenDays == null
                      ? "bg-red-100 text-red-800"
                      : seenDays <= 2
                        ? "bg-emerald-100 text-emerald-800"
                        : seenDays <= 7
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                  }`}
                >
                  {seenDays == null ? "Ei koskaan nähty" : seenDays === 0 ? "Nähty tänään" : `Nähty ${seenDays} pv sitten`}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                <Stat label="Viimeksi nähty" value={fmt(c.lastSeenAt)} />
                <Stat label="Kirjautunut" value={fmt(c.lastSignInAt)} sub={c.userId ? null : "Ei tiliä"} />
                <Stat label="Sivunäytöt" value={c.viewCount} sub={c.lastViewPath} />
                <Stat
                  label="Harjoitukset"
                  value={c.practiceCount}
                  sub={c.practiceCount ? `${Math.round((c.practiceCorrect / c.practiceCount) * 100)} % oikein` : null}
                />
                <Stat label="Harkkakokeet" value={c.exams.length} sub={c.exams[0] ? fmt(c.exams[0].created_at) : null} />
                <Stat label="AI-chat" value={c.chatCount} sub={c.lastChatAt ? fmt(c.lastChatAt) : null} />
              </div>

              {idle && c.userId && (
                <p className="mt-3 text-xs font-semibold text-amber-800">
                  Ei vielä yhtään harjoitusta, harkkakoetta tai chat-viestiä — kannattaa ottaa yhteyttä.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
