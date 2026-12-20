"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORY_LABELS, PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "@/lib/types";
import { slugify } from "@/lib/util";
import { ImageField } from "./image-field";

type FormState = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: Product["category"];
  status: Product["status"];
  tags: string;
  url: string;
  docs: string;
  repo: string;
  raffSlug: string;
  maintainers: string;
  logo: string | null;
  cover: string | null;
};

function toState(product?: Product): FormState {
  return {
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    tagline: product?.tagline ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "web",
    status: product?.status ?? "live",
    tags: product?.tags.join(", ") ?? "",
    url: product?.url ?? "",
    docs: product?.docs ?? "",
    repo: product?.repo ?? "",
    raffSlug: product?.raffSlug ?? "",
    maintainers: product?.maintainers.join(", ") ?? "",
    logo: product?.logo ?? null,
    cover: product?.cover ?? null,
  };
}

export function ProductForm({
  mode,
  product,
}: {
  mode: "create" | "edit";
  product?: Product;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(toState(product));
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function onName(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  }

  function payload() {
    return {
      name: form.name.trim(),
      slug: form.slug.trim(),
      tagline: form.tagline.trim(),
      description: form.description,
      category: form.category,
      status: form.status,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim().replace(/^#/, ""))
        .filter(Boolean),
      url: form.url.trim() || null,
      docs: form.docs.trim() || null,
      repo: form.repo.trim() || null,
      raffSlug: form.raffSlug.trim() || null,
      maintainers: form.maintainers
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
      logo: form.logo,
      cover: form.cover,
    };
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(
        mode === "create" ? "/api/v1/products" : `/api/v1/products/${product?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload()),
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        product?: { id: string };
        error?: string;
      };
      if (!response.ok || !data.product) {
        throw new Error(data.error ?? "Could not save the product.");
      }
      router.push("/console/products");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setBusy(false);
    }
  }

  async function remove() {
    if (!product) return;
    if (!window.confirm(`Delete ${product.name}? Its questions stay, but the product page goes away.`)) {
      return;
    }
    setDeleting(true);
    try {
      const response = await fetch(`/api/v1/products/${product.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Could not delete the product.");
      }
      router.push("/console/products");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input
            id="name"
            className="input"
            value={form.name}
            onChange={(event) => onName(event.target.value)}
            required
            maxLength={80}
          />
        </div>

        <div>
          <label className="label" htmlFor="slug">Slug</label>
          <input
            id="slug"
            className="input mono"
            value={form.slug}
            onChange={(event) => {
              setSlugTouched(true);
              set("slug", slugify(event.target.value));
            }}
            required
            maxLength={60}
          />
          <p className="mt-1 text-[10.5px] text-faint">/p/{form.slug || "slug"}</p>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="tagline">Tagline</label>
          <input
            id="tagline"
            className="input"
            value={form.tagline}
            onChange={(event) => set("tagline", event.target.value)}
            maxLength={180}
            placeholder="One line people read on the card"
          />
        </div>

        <div>
          <label className="label" htmlFor="category">Category</label>
          <select
            id="category"
            className="select"
            value={form.category}
            onChange={(event) => set("category", event.target.value as Product["category"])}
          >
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="status">Status</label>
          <select
            id="status"
            className="select"
            value={form.status}
            onChange={(event) => set("status", event.target.value as Product["status"])}
          >
            {PRODUCT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Description (markdown)</label>
          <textarea
            id="description"
            className="textarea min-h-[9rem]"
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="tags">Tags</label>
          <input
            id="tags"
            className="input"
            value={form.tags}
            onChange={(event) => set("tags", event.target.value)}
            placeholder="security, devtools, private"
          />
        </div>

        <div>
          <label className="label" htmlFor="url">App URL</label>
          <input
            id="url"
            className="input"
            value={form.url}
            onChange={(event) => set("url", event.target.value)}
            placeholder="https://raff.aamsdn.space"
          />
        </div>

        <div>
          <label className="label" htmlFor="docs">Docs URL</label>
          <input
            id="docs"
            className="input"
            value={form.docs}
            onChange={(event) => set("docs", event.target.value)}
            placeholder="https://…/docs"
          />
        </div>

        <div>
          <label className="label" htmlFor="repo">Source URL</label>
          <input
            id="repo"
            className="input"
            value={form.repo}
            onChange={(event) => set("repo", event.target.value)}
            placeholder="https://github.com/…"
          />
        </div>

        <div>
          <label className="label" htmlFor="raff">Raff slug</label>
          <input
            id="raff"
            className="input mono"
            value={form.raffSlug}
            onChange={(event) => set("raffSlug", slugify(event.target.value))}
            placeholder="raff"
          />
          <p className="mt-1 text-[10.5px] text-faint">
            Adds a Downloads link to raff.aamsdn.space/p/&lt;slug&gt;
          </p>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="maintainers">
            Maintainers (emails, comma separated)
          </label>
          <input
            id="maintainers"
            className="input"
            value={form.maintainers}
            onChange={(event) => set("maintainers", event.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
          <ImageField
            kind="logo"
            slug={form.slug}
            value={form.logo}
            onChange={(value) => set("logo", value)}
            label="Logo"
          />
          <ImageField
            kind="cover"
            slug={form.slug}
            value={form.cover}
            onChange={(value) => set("cover", value)}
            label="Cover"
          />
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
        <button type="submit" className="btn btn-primary h-10 gap-1.5" disabled={busy}>
          {busy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {mode === "create" ? "Create product" : "Save changes"}
        </button>

        {mode === "edit" ? (
          <button
            type="button"
            onClick={remove}
            className="btn btn-danger h-9 gap-1.5"
            disabled={deleting}
          >
            {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}
