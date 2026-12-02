import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Best supported language from Accept-Language ("ar-MA,ar;q=0.9,fr;q=0.8" → "ar"). */
function fromAcceptLanguage(header: string | null): Locale | undefined {
  if (!header) return undefined;
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: tag.toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) : 1 };
    })
    .filter((entry) => entry.q > 0)
    .sort((a, b) => b.q - a.q)
    .map((entry) => entry.base)
    .find(isLocale);
}

/**
 * Every page lives under /fr, /ar or /en.
 * - A path without a locale is redirected to: the remembered choice
 *   (cookie), else the browser's language, else French.
 * - A path with a locale refreshes the cookie, so switching language once
 *   is remembered on the next visit to `/`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segment = pathname.split("/")[1];
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;

  if (isLocale(segment)) {
    const response = NextResponse.next();
    if (remembered !== segment) {
      response.cookies.set(LOCALE_COOKIE, segment, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    }
    return response;
  }

  const locale = isLocale(remembered)
    ? remembered
    : (fromAcceptLanguage(request.headers.get("accept-language")) ?? defaultLocale);

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, favicon, robots.txt…).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
