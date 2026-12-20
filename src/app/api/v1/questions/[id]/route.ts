import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireModerator,
  requireUser,
} from "@/lib/api";
import { getThreadDetail, updateThreadModeration, recordThreadView } from "@/lib/repo";
import { parseOrThrow, threadPatchSchema } from "@/lib/validation";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const detail = await getThreadDetail(id);
    if (!detail) return fail(404, "Question not found");

    const url = new URL(request.url);
    if (url.searchParams.get("view") === "1") {
      await recordThreadView(id).catch(() => undefined);
    }

    return json(detail);
  } catch (error) {
    return failFromError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const moderator = await requireModerator(request);
    if (!moderator) {
      const viewer = await requireUser(request);
      return fail(
        viewer ? 403 : 401,
        viewer ? "Only maintainers can moderate a question." : "Sign in first.",
      );
    }

    const patch = parseOrThrow(threadPatchSchema, await readJson(request));
    const thread = await updateThreadModeration(id, patch);
    return json({ question: thread });
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
