"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";

export function AcceptButton({
  replyId,
  threadId,
  accept,
  signedIn,
}: {
  replyId: string;
  threadId: string;
  /** true = mark as answer, false = unmark. */
  accept: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!signedIn) {
      router.push("/signin?next=/t/" + threadId);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/replies/${replyId}/accept`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ threadId, accept }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not update the answer.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <span className="text-[11px] text-rose-500" title={error}>
        {error}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={submit}
      disabled={busy}
      className="btn btn-ghost h-7 gap-1 px-2 text-[11.5px]"
      title={accept ? "Mark as the accepted answer" : "Unmark the accepted answer"}
    >
      {busy ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <CheckCircle2 className={`size-3.5 ${accept ? "text-signal" : ""}`} />
      )}
      {accept ? "Mark as answer" : "Unmark"}
    </button>
  );
}
