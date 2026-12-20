import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Download,
  MessageSquarePlus,
  MessagesSquare,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { ProductCard } from "@/components/product-card";
import { ThreadCard } from "@/components/thread-card";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { getSessionUser } from "@/lib/auth";
import { forumStats, productSummaries, recentThreads } from "@/server/queries";
import { roleFor } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = { title: "Home" };

export default async function HomePage() {
  const [products, stats, recent, session] = await Promise.all([
    productSummaries(),
    forumStats(),
    recentThreads(6),
    getSessionUser(),
  ]);
  const role = session ? await roleFor(session.email) : "member";

  const featured = products
    .filter((product) => product.status !== "archived")
    .slice(0, 8);

  const questions = recent;

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-5">
      {/* hero */}
      <section className="relative isolate border-b border-line/60 pb-10 pt-9 sm:pt-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 hidden size-[430px] opacity-60 xl:block"
        >
          <div className="absolute inset-0 rounded-full border border-line/60" />
          <div className="absolute inset-12 rounded-full border border-line/40" />
          <div className="absolute inset-28 rounded-full border border-accent/20" />
          <div className="absolute inset-0 animate-[f1-float_9s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--accent)_16%,transparent),transparent_62%)]" />
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center">
          <div>
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5 shadow-[inset_0_1px_0_var(--card-highlight)] backdrop-blur">
                <span className="glow-dot" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  one place for everything I build
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <h1 className="mt-5 max-w-2xl text-balance text-[38px] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-[54px]">
                Discover the products.
                <br />
                <span className="text-gradient">Ask anything. Get answers.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-muted">
                The catalog of every product, with a question for each one — answered
                by the community, and by me.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/products" className="btn btn-primary h-10 gap-1.5">
                  <Compass className="size-4" />
                  Browse the catalog
                </Link>
                <Link href="/ask" className="btn h-10 gap-1.5">
                  <MessageSquarePlus className="size-4" />
                  Ask a question
                </Link>
                {role === "owner" ? (
                  <Link href="/console" className="btn btn-ghost h-10 gap-1.5 text-accent">
                    <ShieldCheck className="size-4" />
                    Console
                  </Link>
                ) : null}
              </div>
            </Reveal>

            <Reveal delay={0.22}>
              <div className="mt-6 w-full sm:max-w-sm">
                <SearchBox initial="" placeholder="Search products…" />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.16}>
            <div className="rounded-2xl border border-line/80 bg-surface/45 p-4 shadow-[inset_0_1px_0_var(--card-highlight)] backdrop-blur">
              <div className="flex items-center justify-between px-1">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-faint">
                  platform snapshot
                </p>
                <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
                  <span className="glow-dot" />
                  live
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/50">
                {[
                  { label: "products", value: stats.products },
                  { label: "questions", value: stats.threads },
                  { label: "answers", value: stats.answers },
                  { label: "open", value: stats.open },
                ].map((metric) => (
                  <div key={metric.label} className="bg-surface/70 p-4">
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-faint">
                      {metric.label}
                    </dt>
                    <dd className="mt-1.5 text-[26px] font-semibold leading-none tracking-tight text-ink">
                      {new Intl.NumberFormat("en-US").format(metric.value)}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line/70 bg-surface/40 px-3.5 py-2.5">
                <p className="text-[11.5px] text-muted">Every product lives one click away.</p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-medium text-accent hover:underline"
                >
                  Open catalog
                  <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* android companion */}
      <section className="mt-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-surface/45 p-5 shadow-[inset_0_1px_0_var(--card-highlight)] backdrop-blur sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-2/3 opacity-70"
              style={{
                background:
                  "radial-gradient(60% 90% at 85% 50%, color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%)",
              }}
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-accent-2 text-accent-ink shadow-[0_14px_34px_-14px_var(--glow)]">
                <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(255,255,255,0.4),transparent_60%)]" />
                <Smartphone className="relative size-5" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="eyebrow">the android companion</p>
                <h2 className="mt-1.5 text-[20px] font-semibold tracking-[-0.02em] sm:text-[22px]">
                  Take the floor with you.
                </h2>
                <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-muted">
                  Browse the catalog, ask, answer and vote from your phone — same
                  account, same questions, owner console included. Released and
                  updated through Raff.
                </p>
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <a
                  href="https://raff.aamsdn.space/p/forum-one"
                  className="btn btn-primary h-10 gap-1.5"
                >
                  <Download className="size-4" />
                  Get the Android app
                </a>
                <Link
                  href="/ask?product=forum-one-mobile"
                  className="btn btn-ghost h-8 gap-1.5 text-[12px] text-muted"
                >
                  <MessageSquarePlus className="size-3.5" />
                  Ask about the app
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* catalog */}
      <section className="mt-6">
        <Reveal>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">
                <Sparkles className="size-3.5" />
                the catalog
              </p>
              <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.03em] sm:text-[30px]">
                Every product, one shelf of{" "}
                <span className="text-gradient">questions.</span>
              </h2>
            </div>
            <Link
              href="/products"
              className="btn btn-ghost h-9 gap-1.5 text-[12.5px]"
            >
              All products
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </Reveal>

        {featured.length ? (
          <RevealGroup
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            stagger={0.05}
          >
            {featured.map((product) => (
              <RevealItem key={product.id} className="h-full">
                <ProductCard product={product} canEdit={role === "owner"} />
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          <Reveal>
            <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="icon-tile size-12 animate-[f1-float_8s_ease-in-out_infinite]">
                <Compass className="size-5" />
              </span>
              <p className="text-[15px] font-medium">The catalog is empty</p>
              <p className="max-w-sm text-[12.5px] text-muted">
                Run <code className="mono rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[11px]">pnpm seed</code>{" "}
                or add products in the console.
              </p>
            </div>
          </Reveal>
        )}
      </section>

      {/* recent questions */}
      {questions.length ? (
        <section className="mt-16">
          <Reveal>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">
                  <MessagesSquare className="size-3.5" />
                  recently asked
                </p>
                <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.03em]">
                  Questions on the floor.
                </h2>
              </div>
              <Link
                href="/questions"
                className="btn btn-ghost h-9 gap-1.5 text-[12.5px]"
              >
                All questions
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Reveal>
          <RevealGroup className="grid gap-3 lg:grid-cols-2" stagger={0.05}>
            {questions.map((thread) => (
              <RevealItem key={thread.id}>
                <ThreadCard thread={thread} />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      ) : null}

      {/* how it works */}
      <section className="mt-16">
        <Reveal>
          <div className="card overflow-hidden">
            <div className="grid gap-px bg-line/60 sm:grid-cols-3">
              {[
                {
                  icon: Compass,
                  title: "1 · Find the product",
                  body: "Browse the catalog — every product has a page with what it does and where to open it.",
                },
                {
                  icon: MessageSquarePlus,
                  title: "2 · Ask in one place",
                  body: "Ask about one product or anything at all. No account needed to ask.",
                },
                {
                  icon: Users,
                  title: "3 · Answers from the source",
                  body: "The community answers, and maintainers and the owner answer with a badge you can trust.",
                },
              ].map((item) => (
                <div key={item.title} className="bg-surface/70 p-6">
                  <span className="icon-tile size-10">
                    <item.icon className="size-4" />
                  </span>
                  <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.01em]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
