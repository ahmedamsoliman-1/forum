import Link from "next/link";
import { ArrowRight, MessageSquarePlus, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { roleFor, upsertUser } from "@/lib/repo";
import { RoleBadge } from "@/components/role-badge";
import { SignOutButton } from "@/components/sign-out-button";
import { Reveal } from "@/components/motion/reveal";

export const dynamic = "force-dynamic";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await getSessionUser();
  if (!session) redirect("/signin?next=/account");

  const user = await upsertUser(session.email, session.name);
  const role = await roleFor(user.email);

  return (
    <main className="w-full max-w-2xl pb-4 pt-10">
      <Reveal>
        <p className="eyebrow">account</p>
        <h1 className="mt-2 text-[30px] font-semibold tracking-[-0.035em]">
          {user.name}
        </h1>
        <p className="mt-1 text-[13px] text-muted">{user.email}</p>
      </Reveal>

      <Reveal delay={0.06}>
        <div className="card mt-6 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[14px] font-bold text-accent-ink">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-[14px] font-medium">
                  {user.name}
                  <RoleBadge role={role} />
                </p>
                <p className="text-[11.5px] text-faint">Signed in</p>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.12}>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link href="/ask" className="card card-hover p-4">            <MessageSquarePlus className="size-4 text-accent" />
            <p className="mt-2 text-[13.5px] font-medium">Ask a question</p>
            <p className="text-[11.5px] text-muted">It carries your name and badge.</p>
          </Link>
          {role !== "member" ? (
            <Link href="/console" className="card card-hover p-4">
              <ShieldCheck className="size-4 text-accent" />
              <p className="mt-2 text-[13.5px] font-medium">Open the console</p>
              <p className="text-[11.5px] text-muted">Products and moderation.</p>
            </Link>
          ) : (
            <Link href="/questions" className="card card-hover p-4">
              <ArrowRight className="size-4 text-accent" />
              <p className="mt-2 text-[13.5px] font-medium">Answer a question</p>
              <p className="text-[11.5px] text-muted">Help someone on the floor.</p>
            </Link>
          )}
        </div>
      </Reveal>
    </main>
  );
}
