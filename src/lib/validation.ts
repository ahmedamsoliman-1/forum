import { z } from "zod";
import { BadRequestError } from "./repo";
import { PRODUCT_CATEGORIES, PRODUCT_STATUSES } from "./types";

const slugPattern = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;

export const productSchema = z.object({
  name: z.string().trim().min(1, "name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "slug is required")
    .max(60)
    .regex(slugPattern, "slug may only contain a-z, 0-9 and dashes"),
  tagline: z.string().trim().max(180).optional().default(""),
  description: z.string().max(40000).optional().default(""),
  category: z.enum(PRODUCT_CATEGORIES).optional().default("web"),
  status: z.enum(PRODUCT_STATUSES).optional().default("live"),
  tags: z.array(z.string().trim().max(40)).max(20).optional().default([]),
  url: z.string().max(2000).optional().nullable(),
  docs: z.string().max(2000).optional().nullable(),
  repo: z.string().max(2000).optional().nullable(),
  raffSlug: z
    .string()
    .trim()
    .max(60)
    .regex(slugPattern, "raffSlug may only contain a-z, 0-9 and dashes")
    .optional()
    .nullable(),
  maintainers: z.array(z.string().trim().toLowerCase().max(120)).max(20).optional().default([]),
  logo: z.string().max(2000).optional().nullable(),
  cover: z.string().max(2000).optional().nullable(),
});

export const productPatchSchema = z.object({
  name: z.string().trim().min(1, "name is required").max(80).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(slugPattern, "slug may only contain a-z, 0-9 and dashes")
    .optional(),
  tagline: z.string().trim().max(180).optional(),
  description: z.string().max(40000).optional(),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  status: z.enum(PRODUCT_STATUSES).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  url: z.string().max(2000).optional().nullable(),
  docs: z.string().max(2000).optional().nullable(),
  repo: z.string().max(2000).optional().nullable(),
  raffSlug: z
    .string()
    .trim()
    .max(60)
    .regex(slugPattern, "raffSlug may only contain a-z, 0-9 and dashes")
    .optional()
    .nullable(),
  maintainers: z.array(z.string().trim().toLowerCase().max(120)).max(20).optional(),
  logo: z.string().max(2000).optional().nullable(),
  cover: z.string().max(2000).optional().nullable(),
});

export const threadSchema = z.object({
  title: z.string().trim().min(6, "Give the question a clear title").max(140),
  body: z.string().trim().min(10, "Add a few details").max(20000),
  scope: z
    .string()
    .trim()
    .max(60)
    .optional()
    .default("general"),
  tags: z.array(z.string().trim().max(40)).max(8).optional().default([]),
  /** Guest identity, only used when the caller is not signed in. */
  name: z.string().trim().max(60).optional(),
});

export const threadPatchSchema = z.object({
  status: z.enum(["open", "answered", "closed"]).optional(),
  pinned: z.boolean().optional(),
  locked: z.boolean().optional(),
});

export const replySchema = z.object({
  body: z.string().trim().min(2, "Say a bit more").max(20000),
  name: z.string().trim().max(60).optional(),
});

export const voteSchema = z.object({
  target: z.enum(["thread", "reply"]),
  id: z.string().min(1).max(64),
  dir: z.union([z.literal(1), z.literal(-1)]),
});

export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const path = issue.path.join(".");
        return path ? `${path}: ${issue.message}` : issue.message;
      })
      .join("; ");
    throw new BadRequestError(message);
  }
  return result.data;
}
