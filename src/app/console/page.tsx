import Link from "next/link";
import { ArrowRight, MessageSquarePlus, Package, Plus } from "lucide-react";
import { ThreadCard } from "@/components/thread-card";
import { getForumStats, listThreads } from "@/lib/repo";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export default async function ConsoleOverview() {
  const [stats, open] = await Promise.all([
    getForumStats(),
    listThreads({ status: "open", sort: "activity", limit: 5 }),
  ]);

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { label: "Products", value: stats.products, href: "/console/products" },
            { label: "Questions", value: stats.threads, href: "/console/questions" },
            { label: "Open", value: stats.open, href: "/console/questions" },
            { label: "Answers", value: stats.answers, href: "/console/questions" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="card card-hover p-4"
            >
              <p className="section-label">{item.label}</p>
              <p className="mt-2 text-[28px] font-semibold leading-none tracking-tight">
                {item.value}
              </p>
            </Link>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.06}>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/console/products/new" className="btn btn-primary h-9 gap-1.5">
            <Plus className="size-4" />
            Add a product
          </Link>
          <Link href="/console/questions" className="btn h-9 gap-1.5">
            <MessageSquarePlus className="size-4" />
            Answer a question
          </Link>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] text-faint">
            <Package className="size-3.5" />
            Images live in the shared aamsdn.space bucket
          </span>
        </div>
      </Reveal>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="section-label">Waiting for an answer</h2>
          <Link
            href="/console/questions"
            className="inline-flex items-center gap-1 text-[11.5px] text-muted hover:text-ink"
          >
            All
            <ArrowRight className="size-3" />
          </Link>
        </div>
        {open.length ? (
          <div className="grid gap-3">
            {open.map((thread) => (
              <ThreadCard key={thread.id} thread={thread} />
            ))}
          </div>
        ) : (
          <div className="card p-5 text-[13px] text-muted">
            Every open question has an answer. Nice.
          </div>
        )}
      </section>
    </div>
  );
}
