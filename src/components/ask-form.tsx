"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";

type ProductOption = { slug: string; name: string };

export function AskForm({
  products,
  preselected,
  signedIn,
}: {
  products: ProductOption[];
  preselected: string;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState(preselected);
  const [tags, setTags] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const tagList = tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean)
        .slice(0, 8);

      const response = await fetch("/api/v1/questions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          scope,
          tags: tagList,
          name: signedIn ? undefined : name,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        id?: string;
        error?: string;
      };
      if (!response.ok || !data.id) {
        throw new Error(data.error ?? "Could not post the question.");
      }
      router.push(`/t/${data.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card relative overflow-hidden p-5 sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/55 to-transparent"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ask-title">
            Title
          </label>
          <input
            id="ask-title"
            className="input"
            placeholder="How do I get started with Raff?"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            minLength={6}
            maxLength={140}
          />
        </div>

        <div>
          <label className="label" htmlFor="ask-scope">
            Ask about
          </label>
          <select
            id="ask-scope"
            className="select"
            value={scope}
            onChange={(event) => setScope(event.target.value)}
          >
            <option value="general">Anything (general)</option>
            {products.map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="ask-tags">
            Tags (comma separated)
          </label>
          <input
            id="ask-tags"
            className="input"
            placeholder="setup, api, pricing"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="ask-body">
            Details
          </label>
          <textarea
            id="ask-body"
            className="textarea min-h-[10rem]"
            placeholder="Give context: what you tried, what you expected. Markdown works."
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
            minLength={10}
          />
        </div>

        {!signedIn ? (
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ask-name">
              Your name (posting as a guest)
            </label>
            <input
              id="ask-name"
              className="input"
              placeholder="Anonymous"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
            />
            <p className="mt-1.5 text-[11px] text-faint">
              No account needed. Sign in to get your name and role badge on every
              question.
            </p>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex items-center justify-between">
        <p className="text-[11px] text-faint">
          Posted instantly. Maintainers are notified of every question.
        </p>
        <button type="submit" className="btn btn-primary h-10 gap-1.5" disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-3.5" />}
          Post question
        </button>
      </div>
    </form>
  );
}
