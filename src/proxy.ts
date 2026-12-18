import { NextResponse, type NextRequest } from "next/server";

const locales = ["pt", "en", "es", "de", "fr", "it"];

function pick(header: string | null): string {
  if (!header) return "en";
  const prefs = header
    .split(",")
    .map((p) => {
      const [tag, q] = p.trim().split(";q=");
      return { lang: tag.toLowerCase().slice(0, 2), q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return prefs.find((p) => locales.includes(p.lang))?.lang ?? "en";
}

/** Sends unprefixed paths to the visitor's language: / -> /de, /residencia -> /fr/residencia */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (locales.includes(first)) return;
  const url = req.nextUrl.clone();
  url.pathname = `/${pick(req.headers.get("accept-language"))}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|admin|feeds|_next|img|icon|apple-icon|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
