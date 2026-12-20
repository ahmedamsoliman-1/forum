import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireUser,
} from "@/lib/api";
import {
  acceptReply,
  canModerate,
  getReply,
  getThread,
  getUserById,
  NotFoundError,
} from "@/lib/repo";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

/**
 * Accept (or un-accept) an answer. Allowed for the asker and for moderators.
 * Body: { threadId, accept: boolean }
 */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const identity = await requireUser(request);
    if (!identity) return fail(401, "Sign in to accept an answer.");

    let body: { threadId?: unknown; accept?: unknown };
    try {
      body = (await readJson(request)) as { threadId?: unknown; accept?: unknown };
    } catch {
      return fail(400, "Request body must be JSON");
    }

    const reply = await getReply(id);
    if (!reply) return fail(404, "Answer not found");

    const threadId =
      typeof body.threadId === "string" ? body.threadId : reply.threadId;
    const thread = await getThread(threadId);
    if (!thread) return fail(404, "Question not found");

    const author = thread.authorId ? await getUserById(thread.authorId) : null;
    const isAsker = Boolean(
      author && author.email.toLowerCase() === identity.user.email.toLowerCase(),
    );

    if (!isAsker && !canModerate(identity.role)) {
      return fail(403, "Only the person who asked, or a maintainer, can do that.");
    }

    const accept = body.accept !== false;
    const updated = await acceptReply(thread.id, accept ? id : null);
    return json({ question: updated, acceptedReplyId: updated.acceptedReplyId });
  } catch (error) {
    if (error instanceof NotFoundError) return fail(404, error.message);
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
