import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Lock,
  MessageSquarePlus,
  Pin,
  ThumbsUp,
} from "lucide-react";
import { Markdown } from "@/components/markdown";
import { RoleBadge } from "@/components/role-badge";
import { ReplyComposer } from "@/components/reply-composer";
import { AcceptButton } from "@/components/accept-button";
import { ThreadActions } from "@/components/thread-actions";
import { VoteControl } from "@/components/vote-control";
import { Reveal } from "@/components/motion/reveal";
import { getSessionUser } from "@/lib/auth";
import {
  canModerate,
  getThread,
  getUserById,
  requireThread,
  listReplies,
  roleFor,
  voteState,
} from "@/lib/repo";
import { relativeTime } from "@/lib/util";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const thread = await getThread(id);
  return { title: thread?.title ?? "Question" };
}

export default async function ThreadPage({ params }: Props) {
  const { id } = await params;

  let thread;
  try {
    thread = await requireThread(id);
  } catch {
    notFound();
  }

  const [replies, session] = await Promise.all([listReplies(id), getSessionUser()]);
  const role = session ? await roleFor(session.email) : "member";

  const author = thread.authorId ? await getUserById(thread.authorId) : null;
  const isAsker = Boolean(
    session && author && session.email.toLowerCase() === author.email.toLowerCase(),
  );
  const mod = canModerate(role);

  // The asker can accept an answer on their own question; moderators can too.
  const canAccept = mod || isAsker;

  const voterKey = session?.email ?? null;
  const threadVote = voterKey
    ? ((await voteState("thread", thread.id, voterKey)) as 1 | 0 | -1)
    : (0 as const);

  const replyVotes = new Map<string, 1 | 0 | -1>();
  if (voterKey) {
    await Promise.all(
      replies.map(async (reply) => {
        replyVotes.set(reply.id, (await voteState("reply", reply.id, voterKey)) as 1 | 0 | -1);
      }),
    );
  }

  const accepted = replies.find((reply) => reply.id === thread.acceptedReplyId);
  const rest = replies
    .filter((reply) => reply.id !== thread.acceptedReplyId)
    .sort((a, b) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt));

  return (
    <main className="w-full max-w-4xl pb-4 pt-8">
      <Reveal>
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-faint">
          <Link href="/questions" className="hover:text-ink">
            Questions
          </Link>
          <span>/</span>
          {thread.scope !== "general" ? (
            <Link href={`/p/${thread.scope}`} className="hover:text-ink">
              {thread.scope}
            </Link>
          ) : (
            <span>general</span>
          )}
          <span>/</span>
          <span className="mono">{thread.id}</span>
        </div>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-balance text-[28px] font-semibold leading-tight tracking-[-0.03em] sm:text-[32px]">
              {thread.title}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-faint">
              <span>
                asked {relativeTime(thread.createdAt)} by{" "}
                <span className="text-muted">
                  {author?.name ?? thread.guestName ?? "Guest"}
                </span>
              </span>
              <span>·</span>
              <span>{thread.views} views</span>
              {thread.status === "answered" ? (
                <span className="inline-flex items-center gap-1 text-signal">
                  <CheckCircle2 className="size-3.5" />
                  answered
                </span>
              ) : thread.status === "closed" ? (
                <span className="inline-flex items-center gap-1">
                  <Lock className="size-3.5" />
                  closed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-accent">
                  open
                </span>
              )}
            </div>
          </div>

          {mod ? <ThreadActions thread={thread} /> : null}
        </div>
      </Reveal>

      {/* question body */}
      <Reveal delay={0.06}>
        <section className="card mt-6 p-5 sm:p-6">
          <div className="flex gap-4">
            <div className="flex w-11 shrink-0 flex-col items-center">
              <VoteControl
                target="thread"
                id={thread.id}
                votes={thread.votes}
                initial={threadVote}
                signedInEmail={session?.email}
              />
            </div>
            <div className="min-w-0 flex-1">
              <Markdown>{thread.body}</Markdown>
              {thread.tags.length ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {thread.tags.map((tag) => (
                    <span key={tag} className="chip text-[10.5px] text-faint">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
              {thread.pinned ? (
                <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-accent">
                  <Pin className="size-3" />
                  Pinned by a moderator
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </Reveal>

      {/* accepted answer */}
      {accepted ? (
        <Reveal delay={0.08}>
          <section className="card mt-5 border-signal/40 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[12px] font-medium text-signal">
              <BadgeCheck className="size-4" />
              Accepted answer
            </div>
            <div className="mt-3 flex gap-4">
              <div className="flex w-11 shrink-0 flex-col items-center">
                <VoteControl
                  target="reply"
                  id={accepted.id}
                  votes={accepted.votes}
                  initial={replyVotes.get(accepted.id) ?? 0}
                  signedInEmail={session?.email}
                />
              </div>
              <div className="min-w-0 flex-1">
                <Markdown>{accepted.body}</Markdown>
                <ReplyMeta reply={accepted} />
              </div>
            </div>
            {canAccept ? (
              <div className="mt-4 border-t border-line/70 pt-3 text-right">
                <AcceptButton
                  replyId={accepted.id}
                  threadId={thread.id}
                  accept={false}
                  signedIn={Boolean(session)}
                />
              </div>
            ) : null}
          </section>
        </Reveal>
      ) : null}

      {/* other answers */}
      {rest.length ? (
        <section className="mt-6">
          <h2 className="section-label mb-3">
            {rest.length} {rest.length === 1 ? "answer" : "answers"}
          </h2>
          <div className="space-y-3">
            {rest.map((reply) => (
              <Reveal key={reply.id}>
                <div className="card p-5">
                  <div className="flex gap-4">
                    <div className="flex w-11 shrink-0 flex-col items-center">
                      <VoteControl
                        target="reply"
                        id={reply.id}
                        votes={reply.votes}
                        initial={replyVotes.get(reply.id) ?? 0}
                        signedInEmail={session?.email}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Markdown>{reply.body}</Markdown>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <ReplyMeta reply={reply} />
                        {canAccept && !thread.locked ? (
                          <AcceptButton
                            replyId={reply.id}
                            threadId={thread.id}
                            accept={true}
                            signedIn={Boolean(session)}
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* composer */}
      <section className="mt-8">
        <ReplyComposer
          threadId={thread.id}
          locked={thread.locked}
          signedIn={Boolean(session)}
        />
      </section>
    </main>
  );
}

function ReplyMeta({ reply }: { reply: { authorName: string; authorRole: string; createdAt: string } }) {
  return (
    <div className="mt-3 flex items-center gap-2 text-[11px] text-faint">
      <span className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[9px] font-bold text-accent-ink">
        {reply.authorName.slice(0, 1).toUpperCase()}
      </span>
      <span className="text-muted">{reply.authorName}</span>
      <RoleBadge role={reply.authorRole === "owner" ? "owner" : reply.authorRole === "maintainer" ? "maintainer" : "member"} />
      <span>·</span>
      <span>{relativeTime(reply.createdAt)}</span>
    </div>
  );
}
