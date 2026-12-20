"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { imageSrc } from "@/lib/images";

/** Upload a logo/cover to the shared bucket and keep its storage key. */
export function ImageField({
  kind,
  slug,
  value,
  onChange,
  label,
}: {
  kind: "logo" | "cover";
  slug: string;
  value: string | null;
  onChange: (ref: string | null) => void;
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const src = imageSrc(value);

  async function upload(file: File) {
    if (!slug.trim()) {
      setError("Set the slug first — it names the folder in the bucket.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("kind", kind);
      form.set("slug", slug.trim());
      const response = await fetch("/api/v1/uploads", {
        method: "POST",
        body: form,
      });
      const data = (await response.json().catch(() => ({}))) as {
        ref?: string;
        error?: string;
      };
      if (!response.ok || !data.ref) {
        throw new Error(data.error ?? "Upload failed.");
      }
      onChange(data.ref);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-start gap-3">
        <div
          className={`relative grid shrink-0 place-items-center overflow-hidden border border-line bg-elevated ${
            kind === "logo" ? "size-16 rounded-xl" : "h-16 w-32 rounded-lg"
          }`}
        >
          {src ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="size-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(null)}
                className="absolute right-1 top-1 grid size-5 place-items-center rounded-md bg-black/60 text-white"
                title="Remove image"
              >
                <X className="size-3" />
              </button>
            </>
          ) : (
            <ImagePlus className="size-5 text-faint" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="btn h-8 gap-1.5 px-2.5 text-[12px]"
              disabled={busy}
            >
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
              {value ? "Replace" : "Upload"}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/svg+xml"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload(file);
              }}
            />
            <input
              className="input mono h-8 flex-1 text-[11px]"
              placeholder="or paste an https:// image URL"
              value={value ?? ""}
              onChange={(event) => onChange(event.target.value.trim() || null)}
            />
          </div>
          <p className="mt-1.5 text-[10.5px] text-faint">
            PNG, JPG, WebP, SVG · up to 12 MB · stored in gs://aamsdn.space/forum-one/
          </p>
          {error ? <p className="mt-1 text-[10.5px] text-rose-500">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
