import { NextResponse } from "next/server";
import { updateSession } from "./lib/supabase/middleware";
import { getAccessibleSubjectIds } from "./lib/access";
import { ALL_PROFESSORS } from "./lib/professors";

/** Myyntisivut, joilta maksanut asiakas ohjataan omaan kurssinäkymään. */
const MEMBER_HOME_PATHS = new Set(["/", "/aloita", "/testi", "/kirjaudu"]);

function redirectKeepingCookies(request, sessionResponse, pathname) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const res = NextResponse.redirect(url);
  for (const cookie of sessionResponse.cookies.getAll()) res.cookies.set(cookie);
  return res;
}

/** Turvallinen sisäinen jatko-osoite /kirjaudu?next=… -parametrista. */
function safeNext(value) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value.split("?")[0];
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/" && request.nextUrl.searchParams.get("utm_source") === "paasykoe") {
    const url = request.nextUrl.clone();
    url.pathname = "/aloita";
    return NextResponse.redirect(url);
  }

  const { response, user } = await updateSession(request);

  const needsAuth = pathname.startsWith("/kurssi") || pathname === "/profiili" || pathname.startsWith("/admin");
  if (needsAuth && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/kirjaudu";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Kirjautunut asiakas, jolla on voimassa oleva pääsy: ei tarjouksia, vaan suoraan omiin kursseihin.
  const isSalesPath =
    MEMBER_HOME_PATHS.has(pathname) || pathname === "/tilaa" || pathname.startsWith("/aine/");
  if (user?.email && isSalesPath) {
    let subjectIds = [];
    try {
      subjectIds = await getAccessibleSubjectIds(user.email);
    } catch {
      return response;
    }
    if (subjectIds.length === 0) return response;

    if (pathname === "/kirjaudu") {
      const next = safeNext(request.nextUrl.searchParams.get("next"));
      return redirectKeepingCookies(request, response, next || "/kurssi");
    }
    if (MEMBER_HOME_PATHS.has(pathname)) {
      return redirectKeepingCookies(request, response, "/kurssi");
    }
    if (pathname.startsWith("/aine/")) {
      const subjectId = pathname.slice("/aine/".length).split("/")[0];
      if (subjectIds.includes(subjectId)) {
        return redirectKeepingCookies(request, response, `/kurssi/${subjectId}`);
      }
      return response;
    }
    if (pathname === "/tilaa" && subjectIds.length >= ALL_PROFESSORS.length) {
      // Laudatur Pro / Boost: kaikki aineet jo auki — ei mitään ostettavaa.
      return redirectKeepingCookies(request, response, "/kurssi");
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/aloita",
    "/testi",
    "/kirjaudu",
    "/tilaa",
    "/aine/:path*",
    "/auth/callback",
    "/kurssi/:path*",
    "/profiili",
    "/admin/:path*",
  ],
};
