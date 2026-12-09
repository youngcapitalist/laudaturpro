import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

function safeNextPath(next) {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//")) {
    return "/kurssi";
  }
  return next;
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

/**
 * Auth callback must set session cookies on the redirect response itself.
 * Using cookies() from next/headers + NextResponse.redirect() drops Set-Cookie,
 * so exchange succeeds in Supabase but the browser stays logged out — and the
 * next click of the same magic link then shows "Kirjautuminen epäonnistui".
 */
export async function GET(request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const next = safeNextPath(requestUrl.searchParams.get("next"));
  const base = redirectBase(request);
  const successRedirect = NextResponse.redirect(`${base}${next}`);
  const errorRedirect = NextResponse.redirect(`${base}/kirjaudu?error=auth`);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return errorRedirect;
  }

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

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return successRedirect;
    console.error("[auth/callback] exchangeCodeForSession failed", error.message);
    return errorRedirect;
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) return successRedirect;
    console.error("[auth/callback] verifyOtp failed", error.message);
    return errorRedirect;
  }

  return errorRedirect;
}
