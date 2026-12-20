export const PRODUCT_CATEGORIES = [
  "web",
  "mobile",
  "desktop",
  "cli",
  "extension",
  "service",
  "infra",
  "experiment",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  web: "Web app",
  mobile: "Mobile app",
  desktop: "Desktop app",
  cli: "CLI tool",
  extension: "Extension",
  service: "Service",
  infra: "Infrastructure",
  experiment: "Experiment",
};

export const PRODUCT_STATUSES = ["live", "beta", "building", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const STATUS_LABELS: Record<ProductStatus, string> = {
  live: "Live",
  beta: "Beta",
  building: "Building",
  archived: "Archived",
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  tags: string[];
  /** Public app URL (e.g. https://raff.aamsdn.space). */
  url: string | null;
  docs: string | null;
  repo: string | null;
  /** Slug of the Raff shelf entry for downloads, when one exists. */
  raffSlug: string | null;
  maintainers: string[];
  /** Storage key ("products/<slug>/logo.png") or absolute https URL. */
  logo: string | null;
  cover: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ThreadStatus = "open" | "answered" | "closed";

export type Thread = {
  id: string;
  /** "general" or a product slug. */
  scope: string;
  productId: string | null;
  title: string;
  body: string;
  tags: string[];
  /** Signed-in author; null for guest questions. */
  authorId: string | null;
  guestName: string | null;
  status: ThreadStatus;
  pinned: boolean;
  locked: boolean;
  views: number;
  votes: number;
  replyCount: number;
  acceptedReplyId: string | null;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
};

export type Reply = {
  id: string;
  threadId: string;
  body: string;
  authorId: string | null;
  guestName: string | null;
  isAnswer: boolean;
  votes: number;
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: "owner" | "maintainer" | "member";
  joinedAt: string;
  lastSeenAt: string;
};

export type Role = "owner" | "maintainer" | "member";

export type ThreadWithMeta = Thread & {
  productName: string | null;
  productSlug: string | null;
  authorName: string;
  authorRole: Role;
};

export type ReplyWithMeta = Reply & {
  authorName: string;
  authorRole: Role;
};

export type ThreadDetail = ThreadWithMeta & {
  replies: ReplyWithMeta[];
};

export type ProductSummary = Product & {
  threads: number;
  openQuestions: number;
  lastActivityAt: string | null;
};

export type SortKey = "activity" | "new" | "top" | "unanswered";
