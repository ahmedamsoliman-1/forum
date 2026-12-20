import { NextResponse } from "next/server";
import { getSessionUserFromRequest, type SessionUser } from "./auth";
import { CORS_HEADERS } from "./cors";
import { roleFor, canModerate, canEditCatalog, ForbiddenError } from "./repo";
import type { Role } from "./types";

export { CORS_HEADERS } from "./cors";

export function json(data: unknown, init: ResponseInit = {}): NextResponse {
  return NextResponse.json(data, {
    ...init,
    headers: {
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
      ...(init.headers as Record<string, string> | undefined),
    },
  });
}

export function fail(status: number, message: string, extra?: unknown): NextResponse {
  return json({ error: message, ...(extra ? { detail: extra } : {}) }, { status });
}

export function failFromError(error: unknown): NextResponse {
  const status =
    typeof (error as { status?: unknown })?.status === "number"
      ? Number((error as { status: number }).status)
      : 500;
  const message = error instanceof Error ? error.message : "Unexpected server error";
  if (status >= 500) console.error("[forum-one]", error);
  return fail(status, message);
}

export function preflight(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) {
    // Still try: curl users often forget the header.
    const text = await request.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      throw new Error("Request body must be valid JSON");
    }
  }
  return request.json();
}

/** Cookie or bearer identity, with the resolved forum role. */
export async function requireUser(
  request: Request,
): Promise<{ user: SessionUser; role: Role } | null> {
  const user = await getSessionUserFromRequest(request);
  if (!user) return null;
  return { user, role: await roleFor(user.email) };
}

export async function requireModerator(
  request: Request,
): Promise<{ user: SessionUser; role: Role } | null> {
  const result = await requireUser(request);
  if (!result) return null;
  if (!canModerate(result.role)) return null;
  return result;
}

export async function requireOwner(
  request: Request,
): Promise<{ user: SessionUser; role: Role } | null> {
  const result = await requireUser(request);
  if (!result) return null;
  if (!canEditCatalog(result.role)) return null;
  return result;
}

export { ForbiddenError };
