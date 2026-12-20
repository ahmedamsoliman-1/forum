import { createHash, randomBytes, randomUUID } from "node:crypto";
import { kv, getJSON, getManyJSON, setJSON } from "./redis";
import { adminPassword, INSTANCE_EMAIL, maintainerEmails, ownerEmails } from "./env";
import type {
  Product,
  ProductSummary,
  Reply,
  ReplyWithMeta,
  Role,
  SortKey,
  Thread,
  ThreadDetail,
  ThreadStatus,
  ThreadWithMeta,
  User,
} from "./types";

export class NotFoundError extends Error {
  status = 404;
}
export class ConflictError extends Error {
  status = 409;
}
export class BadRequestError extends Error {
  status = 400;
}
export class ForbiddenError extends Error {
  status = 403;
}

export const PREFIX = "forum1";

export const K = {
  products: `${PREFIX}:products`,
  product: (id: string) => `${PREFIX}:product:${id}`,
  slug: (slug: string) => `${PREFIX}:slug:${slug}`,

  threads: `${PREFIX}:threads`, // activity index (lastActivityAt)
  threadsNew: `${PREFIX}:threads:new`, // createdAt index
  thread: (id: string) => `${PREFIX}:thread:${id}`,
  scopeThreads: (scope: string) => `${PREFIX}:scope:${scope}:threads`,

  replies: (threadId: string) => `${PREFIX}:thread:${threadId}:replies`,
  reply: (id: string) => `${PREFIX}:reply:${id}`,

  votes: (target: "thread" | "reply", id: string) =>
    `${PREFIX}:votes:${target}:${id}`,

  users: `${PREFIX}:users`,
  user: (id: string) => `${PREFIX}:user:${id}`,
  email: (email: string) => `${PREFIX}:email:${email.toLowerCase()}`,

  stats: (name: string) => `${PREFIX}:stats:${name}`,
};

const nowIso = () => new Date().toISOString();
const score = (iso: string) => {
  const value = new Date(iso).getTime();
  return Number.isNaN(value) ? Date.now() : value;
};

export const GENERAL_SCOPE = "general";

/* -------------------------------------------------------------------------- */
/*                                   Users                                    */
/* -------------------------------------------------------------------------- */

export async function upsertUser(email: string, name: string | null): Promise<User> {
  const clean = email.toLowerCase().trim();
  const existingId = await kv().get(K.email(clean));
  const timestamp = nowIso();

  if (existingId) {
    const user = await getJSON<User>(K.user(String(existingId)));
    if (user) {
      const next: User = {
        ...user,
        name: name?.trim() || user.name,
        lastSeenAt: timestamp,
      };
      await setJSON(K.user(next.id), next);
      return next;
    }
  }

  const user: User = {
    id: randomUUID().replace(/-/g, "").slice(0, 24),
    email: clean,
    name: name?.trim() || clean.split("@")[0],
    role: "member",
    joinedAt: timestamp,
    lastSeenAt: timestamp,
  };
  await setJSON(K.user(user.id), user);
  await kv().set(K.email(clean), user.id);
  await kv().zadd(K.users, score(user.joinedAt), user.id);
  return user;
}

export async function getUserById(id: string): Promise<User | null> {
  return getJSON<User>(K.user(id));
}

async function usersByIds(ids: (string | null)[]): Promise<Map<string, User>> {
  const clean = ids.filter((id): id is string => Boolean(id));
  if (!clean.length) return new Map();
  const unique = [...new Set(clean)];
  const users = await getManyJSON<User>(unique.map((id) => K.user(id)));
  const map = new Map<string, User>();
  users.forEach((user, index) => {
    if (user) map.set(unique[index], user);
  });
  return map;
}

/** Users for a list of emails (product maintainers, etc). */
export async function usersByEmails(emails: string[]): Promise<User[]> {
  if (!emails.length) return [];
  const users = await getManyJSON<User>(
    emails.map((email) => K.email(email.toLowerCase())),
  );
  return users.filter((user): user is User => Boolean(user));
}

/* ----------------------------------- roles --------------------------------- */

/** Role of an email in the forum: owner > maintainer > member. */
export async function roleFor(email: string | null | undefined): Promise<Role> {
  if (!email) return "member";
  const clean = email.toLowerCase();
  if (clean === INSTANCE_EMAIL) {
    return adminPassword() ? "owner" : "member";
  }
  if (ownerEmails().includes(clean)) return "owner";
  if (maintainerEmails().includes(clean)) return "maintainer";

  // Product-level maintainers count as maintainers forum-wide.
  const products = await listProducts();
  if (products.some((product) => product.maintainers.includes(clean))) {
    return "maintainer";
  }
  return "member";
}

export function canModerate(role: Role): boolean {
  return role === "owner" || role === "maintainer";
}

export function canEditCatalog(role: Role): boolean {
  return role === "owner";
}

/* -------------------------------------------------------------------------- */
/*                                  Products                                  */
/* -------------------------------------------------------------------------- */

export type ProductInput = {
  slug: string;
  name: string;
  tagline?: string;
  description?: string;
  category?: Product["category"];
  status?: Product["status"];
  tags?: string[];
  url?: string | null;
  docs?: string | null;
  repo?: string | null;
  raffSlug?: string | null;
  maintainers?: string[];
  logo?: string | null;
  cover?: string | null;
};

const cleanText = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export async function listProducts(): Promise<Product[]> {
  const ids = await kv().zrange(K.products, { rev: true });
  if (!ids.length) return [];
  const products = await getManyJSON<Product>(ids.map((id) => K.product(id)));
  return products.filter((product): product is Product => Boolean(product));
}

export async function getProductById(id: string): Promise<Product | null> {
  return getJSON<Product>(K.product(id));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const id = await kv().get(K.slug(slug.toLowerCase()));
  if (!id) return null;
  return getProductById(String(id));
}

export async function requireProductBySlug(slug: string): Promise<Product> {
  const product = await getProductBySlug(slug);
  if (!product) throw new NotFoundError(`Product "${slug}" not found`);
  return product;
}

export async function requireProductById(id: string): Promise<Product> {
  const product = await getProductById(id);
  if (!product) throw new NotFoundError(`Product "${id}" not found`);
  return product;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const slug = input.slug.toLowerCase().trim();
  if (!slug) throw new BadRequestError("slug is required");

  const reserved = await kv().set(K.slug(slug), "pending", { nx: true });
  if (!reserved) throw new ConflictError(`Slug "${slug}" is already in use`);

  const id = randomBytes(6).toString("hex");
  const timestamp = nowIso();
  const product: Product = {
    id,
    slug,
    name: input.name.trim(),
    tagline: input.tagline?.trim() ?? "",
    description: input.description ?? "",
    category: input.category ?? "web",
    status: input.status ?? "live",
    tags: (input.tags ?? []).map((tag) => tag.trim()).filter(Boolean),
    url: cleanText(input.url),
    docs: cleanText(input.docs),
    repo: cleanText(input.repo),
    raffSlug: cleanText(input.raffSlug),
    maintainers: (input.maintainers ?? []).map((email) => email.toLowerCase().trim()).filter(Boolean),
    logo: cleanText(input.logo),
    cover: cleanText(input.cover),
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await setJSON(K.product(id), product);
  await kv().set(K.slug(slug), id);
  await kv().zadd(K.products, score(timestamp), id);
  return product;
}

export async function updateProduct(
  id: string,
  patch: Partial<ProductInput>,
): Promise<Product> {
  const current = await requireProductById(id);

  let slug = current.slug;
  if (patch.slug && patch.slug.toLowerCase() !== current.slug) {
    const next = patch.slug.toLowerCase();
    const taken = await kv().set(K.slug(next), id, { nx: true });
    if (!taken && (await kv().get(K.slug(next))) !== id) {
      throw new ConflictError(`Slug "${next}" is already in use`);
    }
    await kv().del(K.slug(current.slug));
    await kv().set(K.slug(next), id);
    slug = next;
  }

  const updated: Product = {
    ...current,
    slug,
    name: patch.name?.trim() || current.name,
    tagline: patch.tagline !== undefined ? patch.tagline.trim() : current.tagline,
    description: patch.description ?? current.description,
    category: patch.category ?? current.category,
    status: patch.status ?? current.status,
    tags: patch.tags ?? current.tags,
    url: patch.url !== undefined ? cleanText(patch.url) : current.url,
    docs: patch.docs !== undefined ? cleanText(patch.docs) : current.docs,
    repo: patch.repo !== undefined ? cleanText(patch.repo) : current.repo,
    raffSlug:
      patch.raffSlug !== undefined ? cleanText(patch.raffSlug) : current.raffSlug,
    maintainers:
      patch.maintainers !== undefined
        ? patch.maintainers.map((email) => email.toLowerCase().trim()).filter(Boolean)
        : current.maintainers,
    logo: patch.logo !== undefined ? cleanText(patch.logo) : current.logo,
    cover: patch.cover !== undefined ? cleanText(patch.cover) : current.cover,
    updatedAt: nowIso(),
  };

  await setJSON(K.product(id), updated);
  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  const product = await getProductById(id);
  if (!product) return;
  await kv().del(K.product(id));
  await kv().del(K.slug(product.slug));
  await kv().zrem(K.products, id);
}

/* -------------------------------------------------------------------------- */
/*                                   Threads                                  */
/* -------------------------------------------------------------------------- */

export type ThreadInput = {
  title: string;
  body: string;
  scope: string;
  tags?: string[];
  authorId: string | null;
  guestName: string | null;
};

export async function createThread(input: ThreadInput): Promise<Thread> {
  let productId: string | null = null;
  const scope = input.scope === "general" ? "general" : input.scope.toLowerCase();

  if (scope !== "general") {
    const product = await requireProductBySlug(scope);
    productId = product.id;
  }

  const id = randomBytes(6).toString("hex");
  const timestamp = nowIso();

  const thread: Thread = {
    id,
    scope,
    productId,
    title: input.title.trim(),
    body: input.body.trim(),
    tags: (input.tags ?? []).map((tag) => tag.trim()).filter(Boolean).slice(0, 8),
    authorId: input.authorId,
    guestName: input.authorId ? null : input.guestName?.trim() || "Guest",
    status: "open",
    pinned: false,
    locked: false,
    views: 0,
    votes: 0,
    replyCount: 0,
    acceptedReplyId: null,
    lastActivityAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await setJSON(K.thread(id), thread);
  await kv().zadd(K.threads, score(timestamp), id);
  await kv().zadd(K.threadsNew, score(thread.createdAt), id);
  await kv().zadd(K.scopeThreads(scope), score(timestamp), id);
  return thread;
}

export async function getThread(id: string): Promise<Thread | null> {
  return getJSON<Thread>(K.thread(id));
}

export async function requireThread(id: string): Promise<Thread> {
  const thread = await getThread(id);
  if (!thread) throw new NotFoundError(`Thread "${id}" not found`);
  return thread;
}

export type ThreadQuery = {
  scope?: string | null;
  status?: ThreadStatus | null;
  tag?: string | null;
  q?: string | null;
  sort?: SortKey;
  limit?: number;
};

export async function listThreads(query: ThreadQuery = {}): Promise<ThreadWithMeta[]> {
  const sort = query.sort ?? "activity";
  const limit = Math.min(Math.max(query.limit ?? 40, 1), 120);

  // Pull more than the final limit so in-memory filters still fill the page.
  const pool = Math.min(limit * 3, 240);

  let ids: string[];
  if (query.scope && query.scope !== "all") {
    ids = await kv().zrange(K.scopeThreads(query.scope.toLowerCase()), {
      rev: true,
      limit: pool,
    });
  } else if (sort === "new") {
    ids = await kv().zrange(K.threadsNew, { rev: true, limit: pool });
  } else {
    ids = await kv().zrange(K.threads, { rev: true, limit: pool });
  }

  if (!ids.length) return [];
  const threads = (
    await getManyJSON<Thread>(ids.map((id) => K.thread(id)))
  ).filter((thread): thread is Thread => Boolean(thread));

  let filtered = threads;
  if (query.status) {
    filtered = filtered.filter((thread) => thread.status === query.status);
  }
  if (query.tag) {
    const tag = query.tag.toLowerCase();
    filtered = filtered.filter((thread) =>
      thread.tags.some((item) => item.toLowerCase() === tag),
    );
  }
  if (query.q) {
    const needle = query.q.toLowerCase();
    filtered = filtered.filter((thread) =>
      `${thread.title} ${thread.body} ${thread.tags.join(" ")}`
        .toLowerCase()
        .includes(needle),
    );
  }
  if (sort === "unanswered") {
    filtered = filtered.filter((thread) => thread.replyCount === 0 && thread.status !== "closed");
  }

  if (sort === "top") {
    filtered.sort((a, b) => b.votes - a.votes || score(b.lastActivityAt) - score(a.lastActivityAt));
  } else {
    // Pinned questions always surface first, then the chosen order.
    filtered.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sort === "new") return score(b.createdAt) - score(a.createdAt);
      return score(b.lastActivityAt) - score(a.lastActivityAt);
    });
  }

  const page = filtered.slice(0, limit);
  return hydrateThreads(page);
}

async function hydrateThreads(threads: Thread[]): Promise<ThreadWithMeta[]> {
  if (!threads.length) return [];

  const products = new Map<string, Product | null>();
  const scopeSet = new Set(threads.map((thread) => thread.scope));
  for (const scope of scopeSet) {
    if (scope !== "general") {
      products.set(scope, await getProductBySlug(scope));
    }
  }

  const users = await usersByIds(threads.map((thread) => thread.authorId));

  return Promise.all(
    threads.map(async (thread) => {
      const product =
        thread.scope === "general" ? null : products.get(thread.scope) ?? null;
      const user = thread.authorId ? users.get(thread.authorId) : undefined;
      return {
        ...thread,
        productName: product?.name ?? null,
        productSlug: product?.slug ?? null,
        authorName: user?.name ?? thread.guestName ?? "Guest",
        authorRole: await roleFor(user?.email),
      };
    }),
  );
}

/** One thread with its product, author and replies — the mobile detail view. */
export async function getThreadDetail(
  id: string,
): Promise<{
  question: ThreadWithMeta;
  replies: ReplyWithMeta[];
  product: Product | null;
} | null> {
  const thread = await getThread(id);
  if (!thread) return null;

  const [product, author, replies] = await Promise.all([
    thread.scope === "general" ? Promise.resolve(null) : getProductBySlug(thread.scope),
    thread.authorId ? getUserById(thread.authorId) : Promise.resolve(null),
    listReplies(thread.id),
  ]);

  return {
    question: {
      ...thread,
      productName: product?.name ?? null,
      productSlug: product?.slug ?? null,
      authorName: author?.name ?? thread.guestName ?? "Guest",
      authorRole: await roleFor(author?.email),
    },
    replies,
    product,
  };
}

export async function recordThreadView(id: string): Promise<void> {  await kv().incr(K.stats(`views:thread:${id}`));
  const thread = await getThread(id);
  if (!thread) return;
  const updated = { ...thread, views: thread.views + 1 };
  await setJSON(K.thread(id), updated);
}

export async function updateThreadModeration(
  id: string,
  patch: { status?: ThreadStatus; pinned?: boolean; locked?: boolean },
): Promise<Thread> {
  const thread = await requireThread(id);
  const updated: Thread = {
    ...thread,
    status: patch.status ?? thread.status,
    pinned: patch.pinned ?? thread.pinned,
    locked: patch.locked ?? thread.locked,
    updatedAt: nowIso(),
  };
  await setJSON(K.thread(id), updated);
  return updated;
}

/* -------------------------------------------------------------------------- */
/*                                   Replies                                  */
/* -------------------------------------------------------------------------- */

export type ReplyInput = {
  threadId: string;
  body: string;
  authorId: string | null;
  guestName: string | null;
};

export async function appendReply(input: ReplyInput): Promise<Reply> {
  const thread = await requireThread(input.threadId);
  if (thread.locked) throw new ForbiddenError("This thread is locked.");

  const id = randomBytes(6).toString("hex");
  const timestamp = nowIso();

  const reply: Reply = {
    id,
    threadId: thread.id,
    body: input.body.trim(),
    authorId: input.authorId,
    guestName: input.authorId ? null : input.guestName?.trim() || "Guest",
    isAnswer: false,
    votes: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await setJSON(K.reply(id), reply);
  await kv().zadd(K.replies(thread.id), score(timestamp), id);

  const updated: Thread = {
    ...thread,
    replyCount: thread.replyCount + 1,
    lastActivityAt: timestamp,
    updatedAt: timestamp,
  };
  await setJSON(K.thread(thread.id), updated);
  await kv().zadd(K.threads, score(timestamp), thread.id);
  await kv().zadd(K.scopeThreads(thread.scope), score(timestamp), thread.id);

  return reply;
}

export async function getReply(id: string): Promise<Reply | null> {
  return getJSON<Reply>(K.reply(id));
}

export async function listReplies(threadId: string): Promise<ReplyWithMeta[]> {  const ids = await kv().zrange(K.replies(threadId), { rev: false });
  if (!ids.length) return [];
  const replies = (await getManyJSON<Reply>(ids.map((id) => K.reply(id)))).filter(
    (reply): reply is Reply => Boolean(reply),
  );

  // Oldest first; the accepted answer floats to the top in the UI.
  replies.sort((a, b) => score(a.createdAt) - score(b.createdAt));

  const users = await usersByIds(replies.map((reply) => reply.authorId));
  return Promise.all(
    replies.map(async (reply) => {
      const user = reply.authorId ? users.get(reply.authorId) : undefined;
      return {
        ...reply,
        authorName: user?.name ?? reply.guestName ?? "Guest",
        authorRole: await roleFor(user?.email),
      };
    }),
  );
}

export async function acceptReply(threadId: string, replyId: string | null): Promise<Thread> {
  const thread = await requireThread(threadId);
  const updated: Thread = {
    ...thread,
    acceptedReplyId: replyId,
    status: replyId ? "answered" : "open",
    updatedAt: nowIso(),
  };

  // Unset the previously accepted answer, if any.
  if (thread.acceptedReplyId && thread.acceptedReplyId !== replyId) {
    const previous = await getJSON<Reply>(K.reply(thread.acceptedReplyId));
    if (previous) {
      await setJSON(K.reply(previous.id), { ...previous, isAnswer: false });
    }
  }
  if (replyId) {
    const reply = await getJSON<Reply>(K.reply(replyId));
    if (!reply || reply.threadId !== threadId) {
      throw new NotFoundError(`Reply "${replyId}" not found on this thread`);
    }
    await setJSON(K.reply(replyId), { ...reply, isAnswer: true });
  }

  await setJSON(K.thread(threadId), updated);
  return updated;
}

/* -------------------------------------------------------------------------- */
/*                                    Votes                                   */
/* -------------------------------------------------------------------------- */

export async function vote(
  target: "thread" | "reply",
  id: string,
  voterKey: string,
  dir: 1 | -1,
): Promise<{ votes: number; state: 1 | 0 | -1 }> {
  const recordKey = target === "thread" ? K.thread(id) : K.reply(id);
  const record = await getJSON<Thread | Reply>(recordKey);
  if (!record) throw new NotFoundError(`${target} "${id}" not found`);

  const votesKey = K.votes(target, id);
  const current = Number((await kv().hget(votesKey, voterKey)) ?? "0");
  const next = current === dir ? 0 : dir;
  const delta = next - current;

  if (next === 0) {
    await kv().hdel(votesKey, voterKey);
  } else {
    await kv().hset(votesKey, voterKey, String(next));
  }

  const updated = { ...record, votes: Math.max(0, record.votes + delta) };
  await setJSON(recordKey, updated);

  return { votes: updated.votes, state: next };
}

export async function voteState(
  target: "thread" | "reply",
  id: string,
  voterKey: string,
): Promise<1 | 0 | -1> {
  const value = await kv().hget(K.votes(target, id), voterKey);
  return Number(value ?? "0") as 1 | 0 | -1;
}

/* -------------------------------------------------------------------------- */
/*                                    Stats                                   */
/* -------------------------------------------------------------------------- */

export async function getForumStats() {
  const [products, threads] = await Promise.all([
    kv().zcard(K.products),
    kv().zcard(K.threads),
  ]);

  const recent = await kv().zrange(K.threads, { rev: true, limit: 200 });
  const threadsFull = (
    await getManyJSON<Thread>(recent.map((id) => K.thread(id)))
  ).filter((thread): thread is Thread => Boolean(thread));

  const open = threadsFull.filter((thread) => thread.status === "open").length;
  const answered = threadsFull.filter((thread) => thread.status === "answered").length;
  const answers = threadsFull.reduce((sum, thread) => sum + thread.replyCount, 0);

  return {
    products,
    threads,
    open,
    answered,
    answers,
    // Only accurate for the most recent 200 questions; fine for a forum hero.
    countsNote: threads > 200 ? "recent" : "all",
  };
}

/* -------------------------------------------------------------------------- */
/*                               Product summaries                            */
/* -------------------------------------------------------------------------- */
export async function listProductSummaries(): Promise<ProductSummary[]> {
  const products = await listProducts();
  if (!products.length) return [];

  return Promise.all(
    products.map(async (product) => {
      const ids = await kv().zrange(K.scopeThreads(product.slug), { rev: true, limit: 200 });
      const threads = (
        await getManyJSON<Thread>(ids.map((id) => K.thread(id)))
      ).filter((thread): thread is Thread => Boolean(thread));

      const openQuestions = threads.filter((thread) => thread.status === "open").length;
      const lastActivityAt = threads
        .map((thread) => thread.lastActivityAt)
        .sort()
        .at(-1) ?? null;

      return {
        ...product,
        threads: threads.length,
        openQuestions,
        lastActivityAt,
      };
    }),
  );
}

export async function getProductPageData(slug: string): Promise<{
  product: Product;
  threads: ThreadWithMeta[];
} | null> {
  const product = await getProductBySlug(slug);
  if (!product) return null;
  const threads = await listThreads({ scope: product.slug, sort: "activity", limit: 60 });
  return { product, threads };
}

/** Maintenance helper: delete every key owned by Forum One. */
export async function flushForumKeys(): Promise<number> {
  const keys = await kv().scan(`${PREFIX}:*`);
  if (!keys.length) return 0;
  await kv().del(...keys);
  return keys.length;
}
