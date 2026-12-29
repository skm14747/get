import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { INTENDED_LAUNCH_LOCALES } from "@/lib/locales";

const LOCALE_PREFIXES = new Set<string>(INTENDED_LAUNCH_LOCALES.filter((c) => c !== "en"));

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1] ?? "";

  if (!LOCALE_PREFIXES.has(firstSegment)) return NextResponse.next();

  // The root layout reads x-locale with headers(), which sees request headers.
  // Vercel also exposed middleware response headers there; other hosts do not.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-locale", firstSegment);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("x-locale", firstSegment);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon|icon|apple-touch|opengraph|manifest|robots|sitemap|llms).*)"],
};
