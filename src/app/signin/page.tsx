import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, MessagesSquare, Sparkles } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { ForumMark } from "@/components/forum-mark";
import { Reveal } from "@/components/motion/reveal";
import { getSessionUser, passwordLoginAvailable } from "@/lib/auth";
import { appName, firebaseWebConfig } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sign in" };

function safeNext(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value && value.startsWith("/")) return value;
  return "/questions";
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const session = await getSessionUser();
  if (session) redirect(safeNext(params.next));

  const name = appName();

  return (
    <main className="w-full py-8 sm:py-10">
      <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_420px]">
        <Reveal className="hidden lg:block">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[12px] text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" />
              Back to the catalog
            </Link>

            <p className="eyebrow mt-8">
              <Sparkles className="size-3.5" />
              your account
            </p>
            <h1 className="mt-3 max-w-lg text-balance text-[42px] font-semibold leading-[1.05] tracking-[-0.04em]">
              Ask with your name,
              <br />
              <span className="text-gradient">answer with a badge.</span>
            </h1>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
              Guests can ask and answer straight away. Signing in puts your name
              and role on everything you write — maintainers and the owner get a
              badge people can trust.
            </p>

            <ul className="mt-8 space-y-2.5">
              {[
                {
                  icon: BadgeCheck,
                  title: "Role badges",
                  body: "Owner and maintainer answers are marked as first-hand.",
                },
                {
                  icon: MessagesSquare,
                  title: "One identity across products",
                  body: "The same name on every question and answer.",
                },
              ].map((item) => (
                <li
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-line/70 bg-surface/35 px-3.5 py-3 backdrop-blur"
                >
                  <span className="icon-tile mt-0.5 size-8 shrink-0">
                    <item.icon className="size-3.5" />
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-medium">
                      {item.title}
                    </span>
                    <span className="block text-[11.5px] text-muted">
                      {item.body}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 text-center lg:text-left">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-accent to-accent-2 text-accent-ink shadow-[0_16px_40px_-16px_var(--glow)] lg:mx-0">
                <ForumMark className="size-5" />
              </span>
              <h2 className="mt-4 text-[24px] font-semibold tracking-[-0.02em]">
                Sign in to {name}
              </h2>
              <p className="mt-1 text-[13px] text-muted">
                Optional — but it makes every question and answer yours.
              </p>
            </div>

            <LoginForm
              firebase={firebaseWebConfig()}
              passwordEnabled={passwordLoginAvailable()}
              next={safeNext(params.next)}
            />
          </div>
        </Reveal>
      </div>
    </main>
  );
}
