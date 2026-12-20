import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
} from "@/lib/api";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  appendReply,
  getThread,
  listReplies,
  roleFor,
  upsertUser,
} from "@/lib/repo";
import { parseOrThrow, replySchema } from "@/lib/validation";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const thread = await getThread(id);
    if (!thread) return fail(404, "Question not found");
    return json({ replies: await listReplies(id) });
  } catch (error) {
    return failFromError(error);
  }
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  try {
    const body = parseOrThrow(replySchema, await readJson(request));
    const session = await getSessionUserFromRequest(request);
    const account = session ? await upsertUser(session.email, session.name) : null;

    if (!account && !body.name?.trim()) {
      return fail(400, "Add your name to answer as a guest — or sign in.");
    }

    const reply = await appendReply({
      threadId: id,
      body: body.body,
      authorId: account?.id ?? null,
      guestName: account ? null : body.name?.trim() ?? "Guest",
    });

    return json(
      { reply, authorRole: await roleFor(account?.email) },
      { status: 201 },
    );
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
