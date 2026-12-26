"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const MIN_INTERVAL_MS = 5 * 60 * 1000;

/** Kirjaa kurssisivun avauksen — sama polku korkeintaan kerran 5 minuutissa. */
export function ActivityPing() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const key = `lp-ping:${pathname}`;
    try {
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last < MIN_INTERVAL_MS) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // sessionStorage voi olla estetty — kirjataan silti
    }
    fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
