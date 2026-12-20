import Link from "next/link";
import { LogIn, MessageSquarePlus } from "lucide-react";
import { ForumMark } from "./forum-mark";
import { ThemeToggle } from "./theme-toggle";
import { HeaderNav } from "./header-nav";
import { cn } from "@/lib/util";

/**
 * Full-width platform bar: brand aligned with the left rail, primary nav in the
 * content column, and actions on the right. (Distinct from a floating capsule.)
 */
export function SiteHeader({
  appName,
  signedIn = false,
}: {
  appName: string;
  signedIn?: boolean;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="shell flex h-14 items-center gap-2">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 lg:w-56"
          aria-label={`${appName} home`}
        >
          <span className="relative grid size-8 place-items-center overflow-hidden rounded-[10px] bg-gradient-to-br from-accent to-accent-2 text-accent-ink shadow-[0_10px_24px_-12px_var(--glow)] transition-transform duration-300 group-hover:rotate-[-4deg]">
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(255,255,255,0.45),transparent_60%)]" />
            <ForumMark className="relative size-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[14.5px] font-semibold tracking-[-0.02em]">{appName}</span>
            <span className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.22em] text-faint sm:block">
              catalog · q&amp;a
            </span>
          </span>
        </Link>

        <HeaderNav />

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <Link
            href="/ask"
            className="btn btn-primary hidden h-9 gap-1.5 px-3 text-[12.5px] sm:inline-flex"
          >
            <MessageSquarePlus className="size-3.5" />
            Ask
          </Link>
          <Link
            href={signedIn ? "/account" : "/signin"}
            className={cn(
              "btn h-9 gap-1.5 px-2.5 text-[12.5px] sm:px-3",
              signedIn ? "btn-primary" : "btn-ghost",
            )}
            title={signedIn ? "Your account" : "Sign in"}
          >
            {signedIn ? (
              <span className="glow-dot-accent size-1.5" />
            ) : (
              <LogIn className="size-3.5" />
            )}
            <span className="hidden sm:inline">{signedIn ? "Account" : "Sign in"}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
