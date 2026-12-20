import Link from "next/link";
import { redirect } from "next/navigation";
import { ThreadCard } from "@/components/thread-card";
import { getSessionUser } from "@/lib/auth";
import { listThreads, roleFor } from "@/lib/repo";
import type { SortKey } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ConsoleQuestions({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const session = await getSessionUser();
  const role = session ? await roleFor(session.email) : "member";
  if (role === "member") redirect("/console");

  const { sort: sortParam } = await searchParams;
  const sort: SortKey = sortParam === "unanswered" ? "unanswered" : "activity";
  const threads = await listThreads({ sort, limit: 60 });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold tracking-[-0.02em]">
          {threads.length} questions
        </h2>
        <div className="flex items-center gap-1.5">
          <Link
            href="/console/questions"
            className={`btn h-8 text-[12px] ${sort === "activity" ? "text-accent" : ""}`}
          >
            Active
          </Link>
          <Link
            href="/console/questions?sort=unanswered"
            className={`btn h-8 text-[12px] ${sort === "unanswered" ? "text-accent" : ""}`}
          >
            Unanswered
          </Link>
        </div>
      </div>

      <p className="mt-1.5 text-[12px] text-muted">
        Open a question to answer it. Use the pin, lock and close controls on the
        question page.
      </p>

      <div className="mt-4 grid gap-3">
        {threads.map((thread) => (
          <ThreadCard key={thread.id} thread={thread} />
        ))}
      </div>
    </div>
  );
}
