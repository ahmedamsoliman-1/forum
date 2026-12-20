import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Download,
  ExternalLink,
  GitFork,
  MessageSquarePlus,
  MessagesSquare,
  Package,
  ShieldCheck,
} from "lucide-react";
import { ThreadCard } from "@/components/thread-card";
import { ProductCover, ProductLogo } from "@/components/product-logo";
import { StatusBadge } from "@/components/status-badge";
import { RoleBadge } from "@/components/role-badge";
import { Markdown } from "@/components/markdown";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { getSessionUser } from "@/lib/auth";
import { productPage } from "@/server/queries";
import { roleFor, usersByEmails } from "@/lib/repo";
import { CATEGORY_LABELS } from "@/lib/types";
import { relativeTime } from "@/lib/util";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const data = await productPage(slug);
  if (!data) return { title: "Not found" };
  return {
    title: data.product.name,
    description: data.product.tagline || undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [data, session] = await Promise.all([productPage(slug), getSessionUser()]);
  if (!data) notFound();

  const { product, threads } = data;
  const role = session ? await roleFor(session.email) : "member";
  const maintainers = await usersByEmails(product.maintainers);
  const openCount = threads.filter((thread) => thread.status === "open").length;

  return (
    <main className="w-full pb-4 pt-8">
      {/* hero */}
      <Reveal>
        <section className="card overflow-hidden">
          <ProductCover
            cover={product.cover}
            name={product.name}
            slug={product.slug}
            className="h-36 sm:h-44"
          />
          <div className="relative -mt-10 px-5 pb-5 sm:px-7 sm:pb-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <ProductLogo
                  logo={product.logo}
                  name={product.name}
                  slug={product.slug}
                  size="xl"
                  className="border-2 border-surface shadow-[0_18px_40px_-16px_var(--glow)]"
                />
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-[26px] font-semibold tracking-[-0.03em] sm:text-[30px]">
                      {product.name}
                    </h1>
                    <StatusBadge status={product.status} />
                  </div>
                  <p className="mt-1 max-w-xl text-[13.5px] text-muted">
                    {product.tagline || "More about this platform soon."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pb-1">
                {product.url ? (
                  <a
                    href={product.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary h-9 gap-1.5"
                  >
                    <ExternalLink className="size-3.5" />
                    Open {product.name}
                  </a>
                ) : null}
                {product.raffSlug ? (
                  <a
                    href={`https://raff.aamsdn.space/p/${product.raffSlug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn h-9 gap-1.5"
                  >
                    <Download className="size-3.5" />
                    Downloads
                  </a>
                ) : null}
                {product.docs ? (
                  <a
                    href={product.docs}
                    target="_blank"
                    rel="noreferrer"
                    className="btn h-9 gap-1.5"
                  >
                    <BookOpen className="size-3.5" />
                    Docs
                  </a>
                ) : null}
                {product.repo ? (
                  <a
                    href={product.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="btn h-9 gap-1.5"
                    title="Source"
                  >
                    <GitFork className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="chip text-[10.5px]">
                {CATEGORY_LABELS[product.category]}
              </span>
              {product.tags.map((tag) => (
                <span key={tag} className="chip text-[10.5px] text-faint">
                  #{tag}
                </span>
              ))}
              {product.url ? (
                <span className="chip mono text-[10.5px] text-faint">
                  {product.url.replace(/^https?:\/\//, "")}
                </span>
              ) : null}
            </div>
          </div>
        </section>
      </Reveal>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* main column */}
        <div className="min-w-0">
          {product.description ? (
            <Reveal>
              <section className="card p-5 sm:p-6">
                <p className="section-label">About</p>
                <div className="mt-3">
                  <Markdown>{product.description}</Markdown>
                </div>
              </section>
            </Reveal>
          ) : null}

          {/* questions */}
          <section className="mt-8">
            <Reveal>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">
                    <MessagesSquare className="size-3.5" />
                    questions & answers
                  </p>
                  <h2 className="mt-1.5 text-[22px] font-semibold tracking-[-0.02em]">
                    {threads.length
                      ? `${threads.length} asked · ${openCount} open`
                      : "No questions yet"}
                  </h2>
                </div>
                <Link
                  href={`/ask?product=${product.slug}`}
                  className="btn btn-primary h-9 gap-1.5"
                >
                  <MessageSquarePlus className="size-4" />
                  Ask about {product.name}
                </Link>
              </div>
            </Reveal>

            {threads.length ? (
              <RevealGroup className="grid gap-3" stagger={0.04}>
                {threads.map((thread) => (
                  <RevealItem key={thread.id}>
                    <ThreadCard thread={thread} />
                  </RevealItem>
                ))}
              </RevealGroup>
            ) : (
              <Reveal>
                <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
                  <span className="icon-tile size-12">
                    <Package className="size-5" />
                  </span>
                  <p className="text-[14.5px] font-medium">
                    Nothing asked about {product.name} yet
                  </p>
                  <p className="max-w-sm text-[12.5px] text-muted">
                    How do I get started? Who is it for? Ask anything — the
                    maintainer sees every question.
                  </p>
                  <Link
                    href={`/ask?product=${product.slug}`}
                    className="btn btn-primary mt-3 h-9 gap-1.5 self-start"
                  >
                    <MessageSquarePlus className="size-4" />
                    Ask the first question
                  </Link>
                </div>
              </Reveal>
            )}
          </section>
        </div>

        {/* sidebar */}
        <div className="min-w-0">
          <Reveal delay={0.08}>
            <section className="card p-5">
              <p className="section-label">People</p>
              <ul className="mt-3 space-y-2.5">
                {maintainers.length ? (
                  maintainers.map((maintainer) => (
                    <li key={maintainer.email} className="flex items-center gap-2.5">
                      <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[11px] font-bold text-accent-ink">
                        {maintainer.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[12.5px] font-medium">
                            {maintainer.name}
                          </span>
                          <RoleBadge role="maintainer" />
                        </span>
                        <span className="block truncate text-[10.5px] text-faint">
                          {maintainer.email}
                        </span>
                      </span>
                    </li>
                  ))
                ) : (
                  <li className="flex items-center gap-2 text-[12.5px] text-muted">
                    <ShieldCheck className="size-3.5 text-signal" />
                    Maintained by the owner — every answer is first-hand.
                  </li>
                )}
              </ul>
            </section>
          </Reveal>

          <Reveal delay={0.12}>
            <section className="card mt-4 p-5">
              <p className="section-label">Details</p>
              <dl className="mt-3 space-y-2 text-[12px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-faint">Status</dt>
                  <dd className="font-medium">{product.status}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-faint">Questions</dt>
                  <dd className="font-medium">{threads.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-faint">Listed</dt>
                  <dd className="font-medium">{relativeTime(product.createdAt)}</dd>
                </div>
                {product.url ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-faint">Open at</dt>
                    <dd className="min-w-0">
                      <a
                        href={product.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-[180px] items-center gap-1 truncate text-accent hover:underline"
                      >
                        {product.url.replace(/^https?:\/\//, "")}
                        <ArrowUpRight className="size-3 shrink-0" />
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
              {role === "owner" ? (
                <Link
                  href={`/console/products/${product.id}`}
                  className="btn btn-ghost mt-4 h-8 w-full gap-1.5 text-[12px]"
                >
                  Edit in console
                </Link>
              ) : null}
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
