import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
  requireModerator,
  requireUser,
} from "@/lib/api";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  getThreadDetail,
  getUserById,
  updateThreadModeration,
  recordThreadView,
  voteState,
} from "@/lib/repo";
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

    const session = await getSessionUserFromRequest(request);
    if (session) {
      const email = session.email.toLowerCase();
      const author = detail.question.authorId
        ? await getUserById(detail.question.authorId)
        : null;
      const viewerIsAsker =
        author != null && author.email.toLowerCase() === email;
      const [questionVote, replyVotes] = await Promise.all([
        voteState("thread", detail.question.id, email),
        Promise.all(
          detail.replies.map(async (reply) => ({
            id: reply.id,
            vote: await voteState("reply", reply.id, email),
          })),
        ),
      ]);
      const byReply = new Map(replyVotes.map((entry) => [entry.id, entry.vote]));
      return json({
        ...detail,
        viewerIsAsker,
        question: { ...detail.question, viewerVote: questionVote },
        replies: detail.replies.map((reply) => ({
          ...reply,
          viewerVote: byReply.get(reply.id) ?? 0,
        })),
      });
    }

    return json({ ...detail, viewerIsAsker: false });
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
