import { createClient } from "../../../lib/supabase/server";
import { NextResponse } from "next/server";

// Only same-site relative paths, so the link can't redirect elsewhere.
function safeNextPath(raw) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/kurssi";
  return raw;
}

const OTP_TYPES = new Set(["magiclink", "signup", "recovery", "invite", "email_change", "email"]);

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // The shared Supabase auth-email-hook sends ?token_hash=...&type=magiclink links (works in any
  // browser, unlike the PKCE ?code= flow, which only works in the browser that requested the link).
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = safeNextPath(searchParams.get("next"));

  const supabase = createClient();

  if (tokenHash && type && OTP_TYPES.has(type)) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    console.error("[auth/callback] verifyOtp failed:", error.message);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
  }

  return NextResponse.redirect(`${origin}/kirjaudu?error=auth`);
}
