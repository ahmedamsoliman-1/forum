import Link from "next/link";
import { Suspense } from "react";
import { MessageSquarePlus } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { ThreadCard } from "@/components/thread-card";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { listThreads } from "@/lib/repo";
import type { SortKey } from "@/lib/types";
import { cn } from "@/lib/util";

export const dynamic = "force-dynamic";

export const metadata = { title: "Questions" };

const SORTS: { key: SortKey; label: string }[] = [
  { key: "activity", label: "Active" },
  { key: "new", label: "Newest" },
  { key: "top", label: "Top" },
  { key: "unanswered", label: "Unanswered" },
];

type SearchParams = {
  q?: string;
  status?: string;
  sort?: string;
  tag?: string;
};

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim() || null;
  const status =
    params.status === "open" || params.status === "answered" || params.status === "closed"
      ? params.status
      : null;
  const tag = (params.tag ?? "").trim() || null;
  const sort = (SORTS.find((item) => item.key === params.sort)?.key ??
    "activity") as SortKey;

  const threads = await listThreads({ q, status, tag, sort, limit: 60 });

  const href = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: q ?? undefined,
      status: status ?? undefined,
      sort: sort === "activity" ? undefined : sort,
      tag: tag ?? undefined,
      ...patch,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value) next.set(key, value);
    }
    const search = next.toString();
    return search ? `/questions?${search}` : "/questions";
  };

  return (
    <main className="w-full pb-4 pt-10">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">the floor</p>
            <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.035em] sm:text-[38px]">
              Questions, <span className="text-gradient">answered.</span>
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] text-muted">
              Ask about one product or anything at all — the community,
              maintainers and the owner are all here.
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <Suspense fallback={null}>
              <SearchBox initial={q ?? ""} placeholder="Search questions…" />
            </Suspense>
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="mb-6 mt-6 flex flex-wrap items-center gap-1.5">
          {SORTS.map((item) => (
            <Link
              key={item.key}
              href={href({ sort: item.key === "activity" ? undefined : item.key })}
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1.5 text-[12px] transition-all duration-200",
                sort === item.key
                  ? "border-transparent bg-gradient-to-br from-accent to-accent-2 font-medium text-accent-ink shadow-[0_10px_26px_-14px_var(--glow)]"
                  : "border-line bg-surface/55 text-muted hover:-translate-y-px hover:border-line-strong hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-line" />
          {(["open", "answered", "closed"] as const).map((item) => (
            <Link
              key={item}
              href={href({ status: status === item ? undefined : item })}
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1.5 text-[12px] capitalize transition-all duration-200",
                status === item
                  ? "border-transparent bg-gradient-to-br from-accent to-accent-2 font-medium text-accent-ink shadow-[0_10px_26px_-14px_var(--glow)]"
                  : "border-line bg-surface/55 text-muted hover:-translate-y-px hover:border-line-strong hover:text-ink",
              )}
            >
              {item}
            </Link>
          ))}
        </div>
      </Reveal>

      {threads.length ? (
        <RevealGroup className="grid gap-3 xl:grid-cols-2" stagger={0.04}>
          {threads.map((thread) => (
            <RevealItem key={thread.id}>
              <ThreadCard thread={thread} />
            </RevealItem>
          ))}
        </RevealGroup>
      ) : (
        <Reveal>
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p className="text-[15px] font-medium">No questions yet</p>
            <p className="max-w-sm text-[12.5px] text-muted">
              Be the first to ask — about a product or anything else. No account
              needed.
            </p>
            <Link href="/ask" className="btn btn-primary mt-1 gap-1.5">
              <MessageSquarePlus className="size-4" />
              Ask a question
            </Link>
          </div>
        </Reveal>
      )}
    </main>
  );
}
