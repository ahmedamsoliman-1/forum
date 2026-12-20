import { NextResponse, type NextRequest } from "next/server";
import { CORS_HEADERS } from "@/lib/cors";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Answer every API preflight before auth logic: browsers send OPTIONS
  // without credentials, so gating it would fail the preflight.
  if (request.method === "OPTIONS" && pathname.startsWith("/api/")) {
    return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
  }

  if (pathname === "/signin") return NextResponse.next();

  // Mobile companions present the same session JWT as a Bearer token; the
  // route handler verifies it itself, so don't gate it here.
  if (
    pathname.startsWith("/api/owner") &&
    /^Bearer\s+/i.test(request.headers.get("authorization") ?? "")
  ) {
    return NextResponse.next();
  }

  // Only /console pages and /api/owner routes are gated; everything else
  // (questions, answers, votes) is open to members and guests.
  const gated =
    pathname.startsWith("/console") || pathname.startsWith("/api/owner");
  if (!gated) return NextResponse.next();

  let user = null;
  try {
    user = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);
  } catch {
    user = null;
  }

  if (user) return NextResponse.next();

  if (pathname.startsWith("/api/owner")) {
    return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  }

  const url = request.nextUrl.clone();
  url.pathname = "/signin";
  url.search = "";
  if (pathname !== "/console") url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/console/:path*", "/api/:path*"],
};
