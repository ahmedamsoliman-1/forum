import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireUser,
} from "@/lib/api";
import { vote } from "@/lib/repo";
import { parseOrThrow, voteSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const identity = await requireUser(request);
    if (!identity) return fail(401, "Sign in to vote.");

    const body = parseOrThrow(voteSchema, await readJson(request));
    const result = await vote(body.target, body.id, identity.user.email, body.dir);
    return json(result);
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
