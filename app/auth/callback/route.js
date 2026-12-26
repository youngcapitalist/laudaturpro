import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { ensureUserProfile } from "../../../lib/profile";

// Only same-site relative paths, so the link can't redirect elsewhere.
function safeNextPath(raw) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/kurssi";
  return raw;
}

function redirectBase(request) {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (process.env.NODE_ENV !== "development" && forwardedHost) {
    return `${forwardedProto === "http" ? "http" : "https"}://${forwardedHost}`;
  }
  return url.origin;
}

const OTP_TYPES = new Set(["magiclink", "signup", "recovery", "invite", "email_change", "email"]);

/**
 * Auth callback must set session cookies on the redirect response itself.
 * Using cookies() from next/headers + NextResponse.redirect() drops Set-Cookie,
 * so exchange/verify succeeds in Supabase but the browser stays logged out —
 * and the next click of the same one-time link then shows "Kirjautuminen epäonnistui".
 */
export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  // Shared Supabase auth-email-hook sends ?token_hash=...&type=magiclink
  // (works in any browser, unlike PKCE ?code= which needs the requesting browser).
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const next = safeNextPath(requestUrl.searchParams.get("next"));
  const base = redirectBase(request);

  const successRedirect = NextResponse.redirect(`${base}${next}`);
  const errorRedirect = NextResponse.redirect(`${base}/kirjaudu?error=auth`);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return errorRedirect;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          successRedirect.cookies.set(name, value, options);
          errorRedirect.cookies.set(name, value, options);
        });
      },
    },
  });

  let ok = false;

  if (tokenHash && type && OTP_TYPES.has(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) console.error("[auth/callback] verifyOtp failed:", error.message);
    else ok = true;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
    else ok = true;
  }

  if (!ok) return errorRedirect;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) await ensureUserProfile(user).catch((e) => console.error("[auth/callback] profile", e));

  return successRedirect;
}
