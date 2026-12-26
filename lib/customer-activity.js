import { adminFetch, supabaseAdminConfig } from "./drip/supabase-admin.js";
import { normalizeEmail } from "./drip/email-normalize.js";

/** Kaikki auth-käyttäjät sähköpostin mukaan (sivutettu, jaettu projekti). */
async function authUsersByEmail(emails) {
  const cfg = supabaseAdminConfig();
  const wanted = new Set(emails);
  const found = new Map();
  if (!cfg || wanted.size === 0) return found;

  for (let page = 1; page <= 20 && found.size < wanted.size; page++) {
    const res = await fetch(`${cfg.base}/auth/v1/admin/users?page=${page}&per_page=500`, {
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
      cache: "no-store",
    });
    if (!res.ok) break;
    const body = await res.json().catch(() => null);
    const users = Array.isArray(body?.users) ? body.users : Array.isArray(body) ? body : [];
    if (users.length === 0) break;
    for (const u of users) {
      const e = normalizeEmail(u.email);
      if (wanted.has(e)) found.set(e, u);
    }
  }
  return found;
}

async function rows(path) {
  const { data, error } = await adminFetch(path, { cache: "no-store" });
  if (error) return null; // esim. taulua ei ole vielä luotu
  return Array.isArray(data) ? data : [];
}

function latest(...dates) {
  const valid = dates.filter(Boolean).map((d) => new Date(d).getTime()).filter((n) => !Number.isNaN(n));
  return valid.length ? new Date(Math.max(...valid)).toISOString() : null;
}

/** Ostajat ja heidän aktiivisuutensa, viimeksi aktiivinen ensin. */
export async function listCustomerActivity() {
  const purchases = (await rows(
    "laudatur_access?select=email,name,product_id,product_name,price_eur,access_until,created_at&order=created_at.desc"
  )) ?? [];

  const byEmail = new Map();
  for (const p of purchases) {
    const e = normalizeEmail(p.email);
    if (!byEmail.has(e)) byEmail.set(e, { email: e, name: p.name, purchases: [] });
    byEmail.get(e).purchases.push(p);
  }

  const users = await authUsersByEmail([...byEmail.keys()]);
  let activityTableMissing = false;

  const customers = await Promise.all(
    [...byEmail.values()].map(async (c) => {
      const user = users.get(c.email) || null;
      const enc = encodeURIComponent(c.email);
      const [views, practice, exams, chats] = await Promise.all([
        rows(`laudatur_activity?email=eq.${enc}&select=created_at,path&order=created_at.desc&limit=300`),
        rows(`practice_attempts?email=eq.${enc}&select=created_at,correct,subject_id&order=created_at.desc&limit=2000`),
        rows(`exam_submissions?email=eq.${enc}&select=created_at,status,score,max_points,task_title,subject_id&order=created_at.desc`),
        user
          ? rows(`professor_chat_logs?user_id=eq.${user.id}&product=eq.laudatur&select=created_at,subject_id&order=created_at.desc&limit=1000`)
          : Promise.resolve([]),
      ]);
      if (views === null) activityTableMissing = true;

      const v = views ?? [];
      const p = practice ?? [];
      const x = exams ?? [];
      const ch = chats ?? [];
      return {
        ...c,
        userId: user?.id ?? null,
        accountCreatedAt: user?.created_at ?? null,
        lastSignInAt: user?.last_sign_in_at ?? null,
        lastViewAt: v[0]?.created_at ?? null,
        lastViewPath: v[0]?.path ?? null,
        viewCount: v.length,
        practiceCount: p.length,
        practiceCorrect: p.filter((a) => a.correct).length,
        lastPracticeAt: p[0]?.created_at ?? null,
        exams: x,
        chatCount: ch.length,
        lastChatAt: ch[0]?.created_at ?? null,
        lastSeenAt: latest(user?.last_sign_in_at, v[0]?.created_at, p[0]?.created_at, x[0]?.created_at, ch[0]?.created_at),
      };
    })
  );

  customers.sort((a, b) => (b.lastSeenAt || "").localeCompare(a.lastSeenAt || ""));
  return { customers, activityTableMissing };
}
