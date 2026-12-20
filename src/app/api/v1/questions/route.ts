import {
  fail,
  failFromError,
  json,
  preflight,
  readJson,
} from "@/lib/api";
import { getSessionUserFromRequest } from "@/lib/auth";
import { createThread, listThreads, roleFor, upsertUser, voteState } from "@/lib/repo";
import { parseOrThrow, threadSchema } from "@/lib/validation";
import type { SortKey, ThreadStatus } from "@/lib/types";

export const runtime = "nodejs";

const SORTS: SortKey[] = ["activity", "new", "top", "unanswered"];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const sortParam = url.searchParams.get("sort") ?? "activity";
  const statusParam = url.searchParams.get("status");
  const session = await getSessionUserFromRequest(request);

  try {
    let threads = await listThreads({
      scope: url.searchParams.get("scope"),
      q: url.searchParams.get("q"),
      tag: url.searchParams.get("tag"),
      status:
        statusParam === "open" || statusParam === "answered" || statusParam === "closed"
          ? (statusParam as ThreadStatus)
          : null,
      sort: (SORTS.includes(sortParam as SortKey) ? sortParam : "activity") as SortKey,
      limit: Number(url.searchParams.get("limit") ?? 40),
    });

    if (session) {
      const email = session.email.toLowerCase();
      threads = await Promise.all(
        threads.map(async (thread) => ({
          ...thread,
          viewerVote: await voteState("thread", thread.id, email),
        })),
      );
    }
    return json({ questions: threads });
  } catch (error) {
    return failFromError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = parseOrThrow(threadSchema, await readJson(request));
    const session = await getSessionUserFromRequest(request);
    const account = session ? await upsertUser(session.email, session.name) : null;

    if (!account && !body.name?.trim()) {
      return fail(400, "Add your name to post as a guest — or sign in.");
    }

    const thread = await createThread({
      title: body.title,
      body: body.body,
      scope: body.scope || "general",
      tags: body.tags,
      authorId: account?.id ?? null,
      guestName: account ? null : body.name?.trim() ?? "Guest",
    });

    return json(
      {
        id: thread.id,
        question: thread,
        authorRole: await roleFor(account?.email),
      },
      { status: 201 },
    );
  } catch (error) {
    return failFromError(error);
  }
}

export async function OPTIONS() {
  return preflight();
}
