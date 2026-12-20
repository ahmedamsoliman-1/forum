"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock, Pin, Unlock, X } from "lucide-react";
import type { Thread } from "@/lib/types";

/** Moderator controls for a thread: pin, lock and close/reopen. */
export function ThreadActions({ thread }: { thread: Thread }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>, key: string) {
    setBusy(key);
    try {
      await fetch(`/api/v1/questions/${thread.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Action
        onClick={() => patch({ pinned: !thread.pinned }, "pin")}
        busy={busy === "pin"}
        active={thread.pinned}
        icon={thread.pinned ? X : Pin}
        label={thread.pinned ? "Unpin" : "Pin"}
      />
      <Action
        onClick={() => patch({ locked: !thread.locked }, "lock")}
        busy={busy === "lock"}
        active={thread.locked}
        icon={thread.locked ? Unlock : Lock}
        label={thread.locked ? "Unlock" : "Lock"}
      />
      <Action
        onClick={() =>
          patch({ status: thread.status === "closed" ? "open" : "closed" }, "close")
        }
        busy={busy === "close"}
        active={thread.status === "closed"}
        icon={thread.status === "closed" ? Check : X}
        label={thread.status === "closed" ? "Reopen" : "Close"}
      />
    </div>
  );
}

function Action({
  onClick,
  busy,
  active,
  icon: Icon,
  label,
}: {
  onClick: () => void;
  busy: boolean;
  active: boolean;
  icon: typeof Pin;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`btn h-7 gap-1 px-2 text-[11.5px] ${active ? "text-accent" : ""}`}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
