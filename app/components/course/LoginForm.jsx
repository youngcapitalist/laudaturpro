"use client";

import { useState } from "react";
import { createClient } from "../../../lib/supabase/client";

export default function LoginForm({ next = "/kurssi" }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const otpValid = /^\d{6}$/.test(otp.trim());

  async function sendMagicLink(e) {
    e.preventDefault();
    if (!emailValid || state === "loading") return;
    setState("loading");
    setError(null);

    try {
      const check = await fetch("/api/access/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const checkData = await check.json().catch(() => ({}));
      if (!check.ok) {
        setError(checkData.message || "Kurssitilausta ei löydy tällä sähköpostilla.");
        setState("idle");
        return;
      }

      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectTo },
      });
      if (authError) throw authError;
      setOtp("");
      setState("sent");
    } catch {
      setError("Kirjautumislinkin lähetys epäonnistui. Yritä uudelleen.");
      setState("idle");
    }
  }

  async function verifyOtpCode(e) {
    e.preventDefault();
    if (!emailValid || !otpValid || state === "verifying") return;
    setState("verifying");
    setError(null);

    try {
      const supabase = createClient();
      const emailAddress = email.trim();
      const token = otp.trim();
      let authError = (
        await supabase.auth.verifyOtp({ email: emailAddress, token, type: "email" })
      ).error;
      if (authError) {
        authError = (
          await supabase.auth.verifyOtp({ email: emailAddress, token, type: "magiclink" })
        ).error;
      }
      if (authError) throw authError;
      window.location.assign(next.startsWith("/") ? next : "/kurssi");
    } catch {
      setError("Koodi on väärä tai vanhentunut. Tilaa uusi linkki ja kokeile uudelleen.");
      setState("sent");
    }
  }

  if (state === "sent" || state === "verifying") {
    return (
      <div className="rounded-card border border-gold/40 bg-white p-8 shadow-glow">
        <p className="text-center font-heading text-xl font-bold text-navy">Tarkista sähköpostisi</p>
        <p className="mt-3 text-center text-sm text-navy/70">
          Lähetimme kirjautumislinkin osoitteeseen <strong>{email}</strong>. Avaa linkki{" "}
          <strong>samassa selaimessa</strong> (ei vanhaa linkkiä).
        </p>

        <form onSubmit={verifyOtpCode} className="mt-6 border-t border-line pt-6">
          <label htmlFor="login-otp" className="block text-sm font-semibold text-navy">
            Tai syötä 6-numeroinen koodi
          </label>
          <p className="mt-1 text-xs text-navy/50">Jos sähköpostissa lukee kertakäyttökoodi, voit kirjautua sillä ilman linkkiä.</p>
          <input
            id="login-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="mt-1.5 w-full rounded-xl border border-line px-4 py-3 text-center font-heading text-lg tracking-[0.3em] focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/30"
            placeholder="••••••"
          />
          {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={!otpValid || state === "verifying"}
            className="mt-4 w-full rounded-pill bg-navy py-3.5 font-heading text-sm font-bold text-gold hover:bg-navy-light disabled:opacity-50"
          >
            {state === "verifying" ? "Kirjaudutaan…" : "Kirjaudu koodilla"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setState("idle");
            setError(null);
            setOtp("");
          }}
          className="mt-4 w-full text-center text-xs font-semibold text-navy/50 hover:text-navy hover:underline"
        >
          Käytä toista sähköpostia / lähetä uusi linkki
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={sendMagicLink} className="rounded-card border border-line bg-white p-6 shadow-card md:p-8">
      <p className="text-sm text-navy/70">
        Käytä <strong>samaa sähköpostia</strong> kuin Stripe-maksussa. Lähetämme kertakäyttöisen kirjautumislinkin.
      </p>
      <div className="mt-5">
        <label htmlFor="login-email" className="block text-sm font-semibold text-navy">
          Sähköposti
        </label>
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line px-4 py-3 text-sm focus:border-navy focus:outline-none focus:ring-2 focus:ring-gold/30"
          placeholder="sinä@esimerkki.fi"
        />
      </div>
      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={!emailValid || state === "loading"}
        className="mt-6 w-full rounded-pill bg-navy py-3.5 font-heading text-sm font-bold text-gold hover:bg-navy-light disabled:opacity-50"
      >
        {state === "loading" ? "Lähetetään…" : "Lähetä kirjautumislinkki"}
      </button>
      <p className="mt-4 text-center text-xs text-navy/50">
        Ei tiliä?{" "}
        <a href="/tilaa?paketti=laudatur-pro" className="font-semibold text-navy underline">
          Tilaa kurssi
        </a>
      </p>
    </form>
  );
}
