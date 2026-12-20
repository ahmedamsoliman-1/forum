import Link from "next/link";
import { Compass, GitFork, MessageSquarePlus, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { appName } from "@/lib/env";

export const metadata = { title: "About" };

export default function AboutPage() {
  const name = appName();

  return (
    <main className="w-full max-w-3xl pb-4 pt-10">
      <Reveal>
        <p className="eyebrow">about</p>
        <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.035em] sm:text-[38px]">
          One front door to{" "}
          <span className="text-gradient">everything I build.</span>
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-muted">
          {name} is the catalog of every product with a question for each one.
          Discover a product, open it, ask about it — and get answers from the
          community and from me. Deliverables (downloads, versions, channels)
          live on{" "}
          <a
            href="https://raff.aamsdn.space"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            Raff
          </a>
          ; this is where products are known and talked about.
        </p>
      </Reveal>

      <Reveal delay={0.08}>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: Compass,
              title: "Discover",
              body: "Every product on one shelf: what it is, where it lives, who maintains it.",
            },
            {
              icon: MessageSquarePlus,
              title: "Ask",
              body: "One question about one product, or anything at all. No account needed.",
            },
            {
              icon: ShieldCheck,
              title: "Trust",
              body: "Owner and maintainer answers carry a badge — you know who answered.",
            },
          ].map((item) => (
            <div key={item.title} className="card p-5">
              <span className="icon-tile size-10">
                <item.icon className="size-4" />
              </span>
              <h2 className="mt-3 text-[15px] font-semibold">{item.title}</h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.14}>
        <div className="card mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-[14px] font-medium">Run your own Forum One?</p>
            <p className="mt-1 text-[12.5px] text-muted">
              The platform is open — clone it, list your products, take
              questions.
            </p>
          </div>
          <a
            href="https://github.com/ahmedamsoliman-1/forum"
            target="_blank"
            rel="noreferrer"
            className="btn h-9 gap-1.5"
          >
            <GitFork className="size-3.5" />
            Source on GitHub
          </a>
        </div>
      </Reveal>

      <Reveal delay={0.18}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-primary h-10 gap-1.5">
            <Compass className="size-4" />
            Browse the catalog
          </Link>
          <Link href="/ask" className="btn h-10 gap-1.5">
            <MessageSquarePlus className="size-4" />
            Ask a question
          </Link>
        </div>
      </Reveal>
    </main>
  );
}
