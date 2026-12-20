import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Lock,
  MessageCircle,
  Pin,
  ThumbsUp,
  Eye,
} from "lucide-react";
import type { ThreadWithMeta } from "@/lib/types";
import { cn, relativeTime } from "@/lib/util";
import { RoleBadge } from "./role-badge";

export function ThreadCard({ thread }: { thread: ThreadWithMeta }) {
  return (
    <div className="card card-hover relative">
      <Link
        href={`/t/${thread.id}`}
        className="absolute inset-0 z-0 rounded-[inherit]"
        aria-label={thread.title}
      />
      <div className="relative flex gap-4 p-4">
        {/* votes + answers rail */}
        <div className="flex w-14 shrink-0 flex-col items-center gap-1.5 border-r border-line/70 pr-3 pt-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[13px] font-semibold",
              thread.votes > 0 ? "text-accent" : "text-faint",
            )}
          >
            <ThumbsUp className="size-3.5" />
            {thread.votes}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-medium",
              thread.status === "answered"
                ? "bg-signal-soft text-signal"
                : thread.status === "closed"
                  ? "bg-elevated text-faint"
                  : thread.replyCount > 0
                    ? "bg-accent-soft text-accent"
                    : "bg-elevated text-faint",
            )}
            title={
              thread.status === "answered"
                ? "Has an accepted answer"
                : thread.status === "closed"
                  ? "Closed"
                  : "Open question"
            }
          >
            {thread.status === "answered" ? (
              <CheckCircle2 className="size-3" />
            ) : (
              <MessageCircle className="size-3" />
            )}
            {thread.replyCount}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] text-faint">
            <Eye className="size-3" />
            {thread.views}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {thread.pinned ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                <Pin className="size-3" />
                Pinned
              </span>
            ) : null}
            {thread.locked ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-elevated px-1.5 py-0.5 text-[10px] text-faint">
                <Lock className="size-3" />
                Locked
              </span>
            ) : null}
            {thread.scope !== "general" && thread.productSlug ? (
              <Link
                href={`/p/${thread.productSlug}`}
                className="chip z-10 text-[10.5px] hover:text-ink"
              >
                {thread.productName ?? thread.productSlug}
              </Link>
            ) : (
              <span className="chip text-[10.5px]">general</span>
            )}
            {thread.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="chip text-[10.5px] text-faint">
                #{tag}
              </span>
            ))}
          </div>

          <h3 className="mt-1.5 truncate text-[15px] font-semibold tracking-[-0.01em]">
            {thread.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted">
            {thread.body.replace(/[#*`>\[\]]/g, "").slice(0, 220)}
          </p>

          <div className="mt-2.5 flex items-center gap-2 text-[11px] text-faint">
            <span className="inline-flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[8px] font-bold text-accent-ink">
                {thread.authorName.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-muted">{thread.authorName}</span>
              {thread.authorRole !== "member" ? (
                thread.authorRole === "owner" ? (
                  <RoleBadge role="owner" />
                ) : (
                  <RoleBadge role="maintainer" />
                )
              ) : null}
            </span>
            <span>·</span>
            <span>{relativeTime(thread.lastActivityAt)}</span>
            {thread.acceptedReplyId ? (
              <span className="ml-auto inline-flex items-center gap-1 text-signal">
                <BadgeCheck className="size-3.5" />
                answered
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
