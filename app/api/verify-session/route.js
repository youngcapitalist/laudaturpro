import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { markDripConverted } from "../../../lib/drip/enroll.js";
import { canonicalEmailKey, normalizeEmail } from "../../../lib/drip/email-normalize.js";
import { sendWelcomeEmail } from "../../../lib/welcome-email.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Pääsy kevään yo-kokeiden yli: seuraava 15.7. (klo 24 Suomen aikaa) ostohetkestä.
function accessUntil(now = new Date()) {
  const y = now.getUTCFullYear();
  const thisYear = Date.UTC(y, 6, 15, 21, 0, 0);
  return new Date(now.getTime() > thisYear ? Date.UTC(y + 1, 6, 15, 21, 0, 0) : thisYear).toISOString();
}

const AUTO_LOGIN_WINDOW_MS = 24 * 60 * 60 * 1000;

function supabaseAdmin() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
  return url && key ? { url, key } : null;
}

/**
 * Kirjaa ostaja sisään heti maksun jälkeen samassa selaimessa.
 * Stripe-sessionin sähköposti todistaa omistajuuden tälle ostolle — ei tarvita
 * erillistä magic link -klikitystä. Toimii sekä uudelle että olemassa olevalle
 * tilille, kun sähköposti = session.customer email.
 *
 * Session-cookiet pitää kirjoittaa JSON-vastaukseen (ei cookies()-helperiin),
 * muuten selain jää uloskirjautuneeksi kuten magic-link-bugissa.
 */
async function signInBuyer(request, response, email, sessionId) {
  const admin = supabaseAdmin();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!admin || !supabaseUrl || !supabaseAnon || !email || !sessionId) return false;

  const headers = { apikey: admin.key, Authorization: `Bearer ${admin.key}`, "Content-Type": "application/json" };

  // Varmista tili: luo jos puuttuu, muuten käytä olemassa olevaa samalla emaililla.
  const created = await fetch(`${admin.url}/auth/v1/admin/users`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      email,
      email_confirm: true,
      user_metadata: { brand: "laudaturpro", created_via: "checkout", checkout_session: sessionId },
    }),
  }).catch(() => null);

  if (!created?.ok) {
    const list = await fetch(`${admin.url}/auth/v1/admin/users?per_page=1000`, { headers }).catch(() => null);
    const users = list?.ok ? (await list.json().catch(() => ({}))).users || [] : [];
    const existing = users.find((u) => String(u.email || "").toLowerCase() === email.toLowerCase());
    if (!existing) {
      console.error("[verify-session] user missing after create failed", created?.status);
      return false;
    }
    // Päivitä metadata ostoon (ei pakollinen kirjautumiseen).
    await fetch(`${admin.url}/auth/v1/admin/users/${existing.id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        user_metadata: {
          ...(existing.user_metadata || {}),
          brand: "laudaturpro",
          last_checkout_session: sessionId,
        },
      }),
    }).catch(() => null);
  }

  const res = await fetch(`${admin.url}/auth/v1/admin/generate_link`, {
    method: "POST",
    headers,
    body: JSON.stringify({ type: "magiclink", email }),
  });
  const link = await res.json().catch(() => ({}));
  const tokenHash = link.hashed_token || link.properties?.hashed_token;
  if (!res.ok || !tokenHash) {
    console.error("[verify-session] generate_link failed", res.status, link?.msg || link?.error_description || "");
    return false;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
  if (error) {
    console.error("[verify-session] verifyOtp failed", error.message);
    return false;
  }
  return true;
}

async function saveAccess(record) {
  const supaUrl = process.env.SUPABASE_URL;
  const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
  if (!supaUrl || !supaKey) {
    console.log("[LAUDATUR ACCESS]", JSON.stringify(record));
    return { ok: true, stored: "log" };
  }

  const base = supaUrl.replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
  const res = await fetch(`${base}/rest/v1/laudatur_access?on_conflict=stripe_session_id`, {
    method: "POST",
    headers: {
      apikey: supaKey,
      Authorization: `Bearer ${supaKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    console.error("[LAUDATUR ACCESS] supabase failed", res.status, txt);
    return { ok: false };
  }
  return { ok: true, stored: "supabase" };
}

export async function POST(request) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return NextResponse.json({ error: "stripe_not_configured" }, { status: 503 });

  let data;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const sessionId = typeof data?.sessionId === "string" ? data.sessionId.trim() : "";
  if (!sessionId.startsWith("cs_")) {
    return NextResponse.json({ error: "invalid_session" }, { status: 400 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2024-11-20.acacia" });
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== "paid") {
    return NextResponse.json({ error: "not_paid", status: session.payment_status }, { status: 402 });
  }

  const meta = session.metadata || {};
  const email = normalizeEmail(session.customer_details?.email || session.customer_email || "");
  const record = {
    email,
    email_key: canonicalEmailKey(email),
    name: meta.customer_name || session.customer_details?.name || null,
    product_id: meta.product_id || null,
    product_name: meta.product_name || null,
    price_eur: meta.price_eur ? Number(meta.price_eur) : session.amount_total ? Math.round(session.amount_total / 100) : null,
    stripe_session_id: session.id,
    stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
    access_until: accessUntil(),
    utm_source: meta.utm_source || null,
    utm_medium: meta.utm_medium || null,
  };

  const result = await saveAccess(record);

  // Auto-login only shortly after payment, so an old success URL can't be reused as a login.
  const fresh = Date.now() - session.created * 1000 < AUTO_LOGIN_WINDOW_MS;
  // Placeholder response so signInBuyer can attach Set-Cookie before we finalize JSON.
  const cookieCarrier = NextResponse.json({ ok: true });
  let signedIn = false;
  if (fresh && email) {
    signedIn = await signInBuyer(request, cookieCarrier, email, session.id).catch((err) => {
      console.error("[verify-session] signInBuyer failed", err);
      return false;
    });
  }

  if (result.ok && email) {
    await markDripConverted(email, "laudaturpro").catch((err) =>
      console.error("[DRIP] mark converted failed", err)
    );
    await sendWelcomeEmail({
      email,
      name: record.name,
      productId: record.product_id,
      productName: record.product_name,
      sessionId,
    }).catch((err) => console.error("[WELCOME EMAIL] send failed", err));
  }

  const response = NextResponse.json({
    ok: true,
    email,
    productName: record.product_name,
    stored: result.stored,
    signedIn,
  });
  for (const cookie of cookieCarrier.cookies.getAll()) {
    response.cookies.set(cookie);
  }
  return response;
}
