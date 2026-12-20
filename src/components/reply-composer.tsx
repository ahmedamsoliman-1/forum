"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageSquarePlus, Send } from "lucide-react";

export function ReplyComposer({
  threadId,
  locked,
  signedIn,
}: {
  threadId: string;
  locked: boolean;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (locked) {
    return (
      <div className="card flex items-center gap-3 p-5 text-[13px] text-muted">
        <span className="icon-tile size-9">
          <Loader2 className="size-4" />
        </span>
        This thread is locked — new answers are disabled.
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/questions/${threadId}/replies`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body, name: signedIn ? undefined : name }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not post the answer.");
      setBody("");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <p className="eyebrow">
          <MessageSquarePlus className="size-3.5" />
          your answer
        </p>
        {!signedIn ? (
          <span className="text-[11px] text-faint">
            guests can answer with a name
          </span>
        ) : null}
      </div>

      {!signedIn ? (
        <div className="mt-3">
          <label className="label" htmlFor="reply-name">
            Name
          </label>
          <input
            id="reply-name"
            className="input"
            placeholder="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
          />
        </div>
      ) : null}

      <div className="mt-3">
        <textarea
          className="textarea"
          placeholder="Write your answer… markdown works."
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
          minLength={2}
        />
      </div>

      {error ? (
        <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] text-faint">
          Markdown supported. Be kind and be specific.
        </p>
        <button type="submit" className="btn btn-primary h-9 gap-1.5" disabled={busy}>
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-3.5" />
          )}
          Post answer
        </button>
      </div>
    </form>
  );
}
