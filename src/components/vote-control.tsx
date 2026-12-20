"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import { cn } from "@/lib/util";

export function VoteControl({
  target,
  id,
  votes,
  initial,
  signedInEmail,
}: {
  target: "thread" | "reply";
  id: string;
  votes: number;
  initial: 1 | 0 | -1;
  /** Undefined when the viewer is a guest. */
  signedInEmail?: string | null;
}) {
  const router = useRouter();
  const [count, setCount] = useState(votes);
  const [state, setState] = useState<1 | 0 | -1>(initial);
  const [busy, setBusy] = useState(false);

  async function vote() {
    if (!signedInEmail) {
      router.push(`/signin?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const dir = state === 1 ? -1 : 1;
    setBusy(true);
    try {
      const response = await fetch("/api/v1/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ target, id, dir }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        votes?: number;
        state?: 1 | 0 | -1;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "Vote failed");
      setCount(data.votes ?? count);
      setState(data.state ?? 0);
    } catch {
      // Quietly keep the previous state on failure.
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={vote}
      disabled={busy}
      title={signedInEmail ? "Upvote" : "Sign in to vote"}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 transition-colors",
        state === 1
          ? "bg-accent-soft text-accent"
          : "text-faint hover:bg-elevated hover:text-ink",
      )}
    >
      <ThumbsUp className={cn("size-4", busy && "animate-pulse")} />
      <span className="text-[12.5px] font-semibold leading-none">{count}</span>
    </button>
  );
}
