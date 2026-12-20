import Link from "next/link";
import { GitFork } from "lucide-react";
import { ForumMark } from "./forum-mark";

export function SiteFooter({ appName }: { appName: string }) {
  return (
    <footer className="shell mt-16 pb-24 md:pb-8">
      <div className="divider-glow w-full" />
      <div className="flex flex-col items-center justify-between gap-4 pt-6 sm:flex-row">
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-accent-ink">
            <ForumMark className="size-3.5" />
          </span>
          <span className="text-[12.5px] text-muted">
            {appName} — the front door to everything I build.
          </span>
        </div>
        <div className="flex items-center gap-4 text-[12px] text-muted">
          <Link href="/products" className="hover:text-ink">
            Products
          </Link>
          <Link href="/questions" className="hover:text-ink">
            Questions
          </Link>
          <Link href="/about" className="hover:text-ink">
            About
          </Link>
          <a
            href="https://raff.aamsdn.space/p/forum-one"
            className="hover:text-ink"
          >
            Android app
          </a>
          <a
            href="https://github.com/ahmedamsoliman-1"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-ink"
          >
            <GitFork className="size-3.5" />
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
