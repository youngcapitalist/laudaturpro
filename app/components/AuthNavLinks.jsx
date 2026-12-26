"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

const SALES_LINKS = [
  { label: "Laske hintasi", href: "/aloita" },
  { label: "AI-professorit", href: "/#professorit" },
  { label: "Kurssit", href: "/#kurssit" },
  { label: "Paketit", href: "/#paketit" },
  { label: "Usein kysyttyä", href: "/#faq" },
];

const linkClass = "font-heading text-[15px] font-semibold text-white/90 transition-colors hover:text-gold";
const ctaClass =
  "ml-auto rounded-pill bg-gold px-5 py-2.5 font-heading text-sm font-bold text-navy transition-opacity hover:opacity-90";

/**
 * Tila: kirjautunut + maksanut ("member") vai vierailija.
 * Jos palvelin tietää tilan jo (member-prop), ei haeta erikseen.
 */
function useMemberState(memberProp) {
  const [state, setState] = useState({
    loggedIn: memberProp === true,
    member: memberProp === true,
    admin: false,
  });

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    const load = () =>
      fetch("/api/me", { cache: "no-store" })
        .then((r) => r.json())
        .then((data) => {
          if (!cancelled) setState({ loggedIn: !!data.loggedIn, member: !!data.member, admin: !!data.admin });
        })
        .catch(() => {});

    load();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") load();
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return state;
}

export function LaudaturNavContent({ member: memberProp, logo }) {
  const router = useRouter();
  const { loggedIn, member, admin } = useMemberState(memberProp);

  async function handleLogout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (member) {
    return (
      <>
        <a href="/kurssi" className="flex shrink-0 items-center gap-3" aria-label="Omat kurssit">
          {logo}
        </a>
        <nav className="hidden flex-1 items-center gap-7 md:flex" aria-label="Päävalikko">
          <Link href="/kurssi" className={linkClass}>
            Omat kurssit
          </Link>
          <Link href="/profiili" className={linkClass}>
            Profiili
          </Link>
          {admin && (
            <Link href="/admin/harkkakokeet" className={linkClass}>
              Harkkakokeet
            </Link>
          )}
          <button type="button" onClick={handleLogout} className={`${linkClass} text-white/60`}>
            Kirjaudu ulos
          </button>
        </nav>
        <Link href="/kurssi" className={ctaClass}>
          Jatka opiskelua →
        </Link>
      </>
    );
  }

  return (
    <>
      <a href="/" className="flex shrink-0 items-center gap-3" aria-label="LaudaturPro.fi">
        {logo}
      </a>
      <nav className="hidden flex-1 items-center gap-7 md:flex" aria-label="Päävalikko">
        {SALES_LINKS.map((item) => (
          <a key={item.label} href={item.href} className={linkClass}>
            {item.label}
          </a>
        ))}
        {loggedIn ? (
          <Link href="/profiili" className="font-heading text-[15px] font-semibold text-gold hover:text-gold-light">
            Profiili
          </Link>
        ) : (
          <Link href="/kirjaudu" className="font-heading text-[15px] font-semibold text-gold hover:text-gold-light">
            Kirjaudu
          </Link>
        )}
      </nav>
      <a href="/aloita" className={ctaClass}>
        Laske hintasi
      </a>
    </>
  );
}
