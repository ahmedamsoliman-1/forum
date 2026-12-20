import fs from "node:fs";
import { Redis } from "@upstash/redis";
import { isProd, redisConfig } from "./env";

/**
 * A deliberately small key-value interface. Upstash backs it in production;
 * a file-persisted in-memory store backs it in development so the app runs
 * with nothing configured (`pnpm dev` works out of the box).
 */
export interface Kv {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, opts?: { nx?: boolean }): Promise<boolean>;
  del(...keys: string[]): Promise<void>;
  mget(...keys: string[]): Promise<(string | null)[]>;
  incr(key: string): Promise<number>;

  zadd(key: string, score: number, member: string): Promise<void>;
  zrem(key: string, member: string): Promise<void>;
  zrange(key: string, opts?: { rev?: boolean; limit?: number }): Promise<string[]>;
  zcard(key: string): Promise<number>;

  hget(key: string, field: string): Promise<string | null>;
  hset(key: string, field: string, value: string): Promise<void>;
  hdel(key: string, field: string): Promise<void>;
  hgetall(key: string): Promise<Record<string, string>>;

  /** Keys matching a glob, for maintenance tasks (reset, export). */
  scan(pattern: string): Promise<string[]>;
}

/* --------------------------------- upstash --------------------------------- */

class UpstashKv implements Kv {
  constructor(private readonly client: Redis) {}

  get(key: string) {
    return this.client.get<string>(key);
  }

  async set(key: string, value: string, opts: { nx?: boolean } = {}) {
    if (opts.nx) {
      const result = await this.client.set(key, value, { nx: true });
      return result !== null;
    }
    await this.client.set(key, value);
    return true;
  }

  async del(...keys: string[]) {
    if (keys.length) await this.client.del(...keys);
  }

  async mget(...keys: string[]) {
    if (!keys.length) return [];
    const values = await this.client.mget<(string | null)[]>(...keys);
    return values ?? [];
  }

  async incr(key: string) {
    return Number(await this.client.incr(key));
  }

  async zadd(key: string, score: number, member: string) {
    await this.client.zadd(key, { score, member });
  }

  async zrem(key: string, member: string) {
    await this.client.zrem(key, member);
  }

  async zrange(key: string, opts: { rev?: boolean; limit?: number } = {}) {
    const stop = opts.limit ? opts.limit - 1 : -1;
    const values = await this.client.zrange<string[]>(key, 0, stop, {
      rev: opts.rev ?? false,
    });
    return values ?? [];
  }

  async zcard(key: string) {
    return Number(await this.client.zcard(key));
  }

  hget(key: string, field: string) {
    return this.client.hget<string>(key, field);
  }

  async hset(key: string, field: string, value: string) {
    await this.client.hset(key, { [field]: value });
  }

  async hdel(key: string, field: string) {
    await this.client.hdel(key, field);
  }

  async hgetall(key: string) {
    return (await this.client.hgetall<Record<string, string>>(key)) ?? {};
  }

  async scan(pattern: string) {
    const keys: string[] = [];
    let cursor = "0";
    do {
      const [next, batch] = await this.client.scan(cursor, {
        match: pattern,
        count: 200,
      });
      cursor = String(next);
      if (batch?.length) keys.push(...batch);
    } while (cursor !== "0");
    return keys;
  }
}

/* ------------------------------- dev fallback ------------------------------ */

type DevData = {
  strings: Record<string, string>;
  zsets: Record<string, Record<string, number>>;
  hashes: Record<string, Record<string, string>>;
};

const globalKey = "__forumOneDevKv";

class DevKv implements Kv {
  private data: DevData;
  private readonly file: string;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.file = `${process.cwd()}/.dev-data/kv.json`;
    this.data = this.load();
  }

  private load(): DevData {
    try {
      if (fs.existsSync(this.file)) {
        const parsed = JSON.parse(fs.readFileSync(this.file, "utf8"));
        return {
          strings: parsed.strings ?? {},
          zsets: parsed.zsets ?? {},
          hashes: parsed.hashes ?? {},
        };
      }
    } catch {
      // A corrupt dev file should never stop the app.
    }
    return { strings: {}, zsets: {}, hashes: {} };
  }

  private persist() {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        fs.mkdirSync(`${process.cwd()}/.dev-data`, { recursive: true });
        fs.writeFileSync(this.file, JSON.stringify(this.data));
      } catch {
        // Best effort only.
      }
    }, 120);
  }

  async get(key: string) {
    return this.data.strings[key] ?? null;
  }

  async set(key: string, value: string, opts: { nx?: boolean } = {}) {
    if (opts.nx && key in this.data.strings) return false;
    this.data.strings[key] = value;
    this.persist();
    return true;
  }

  async del(...keys: string[]) {
    for (const key of keys) {
      delete this.data.strings[key];
      delete this.data.zsets[key];
      delete this.data.hashes[key];
    }
    this.persist();
  }

  async mget(...keys: string[]) {
    return keys.map((key) => this.data.strings[key] ?? null);
  }

  async incr(key: string) {
    const next = Number(this.data.strings[key] ?? "0") + 1;
    this.data.strings[key] = String(next);
    this.persist();
    return next;
  }

  async zadd(key: string, score: number, member: string) {
    (this.data.zsets[key] ??= {})[member] = score;
    this.persist();
  }

  async zrem(key: string, member: string) {
    if (this.data.zsets[key]) delete this.data.zsets[key][member];
    this.persist();
  }

  async zrange(key: string, opts: { rev?: boolean; limit?: number } = {}) {
    const entries = Object.entries(this.data.zsets[key] ?? {});
    entries.sort(([, a], [, b]) => a - b);
    if (opts.rev) entries.reverse();
    const sliced = opts.limit ? entries.slice(0, opts.limit) : entries;
    return sliced.map(([member]) => member);
  }

  async zcard(key: string) {
    return Object.keys(this.data.zsets[key] ?? {}).length;
  }

  async hget(key: string, field: string) {
    return this.data.hashes[key]?.[field] ?? null;
  }

  async hset(key: string, field: string, value: string) {
    (this.data.hashes[key] ??= {})[field] = value;
    this.persist();
  }

  async hdel(key: string, field: string) {
    if (this.data.hashes[key]) delete this.data.hashes[key][field];
    this.persist();
  }

  async hgetall(key: string) {
    return { ...(this.data.hashes[key] ?? {}) };
  }

  async scan(pattern: string) {
    const regex = new RegExp(
      "^" +
        pattern
          .replace(/[.+^${}()|[\]\\]/g, "\\$&")
          .replace(/\*/g, ".*")
          .replace(/\?/g, ".") +
        "$",
    );
    const keys = new Set([
      ...Object.keys(this.data.strings),
      ...Object.keys(this.data.zsets),
      ...Object.keys(this.data.hashes),
    ]);
    return [...keys].filter((key) => regex.test(key));
  }
}

/* --------------------------------- exports --------------------------------- */

type GlobalWithKv = typeof globalThis & { [globalKey]?: Kv };

export function kv(): Kv {
  const scope = globalThis as GlobalWithKv;
  if (scope[globalKey]) return scope[globalKey];

  const { url, token } = redisConfig();
  let client: Kv;

  if (url && token) {
    client = new UpstashKv(
      new Redis({
        url,
        token,
        automaticDeserialization: false,
        retry: { retries: 2, backoff: () => 50 },
      }),
    );
  } else if (!isProd()) {
    client = new DevKv();
    console.warn(
      "[forum-one] UPSTASH_REDIS_REST_URL/TOKEN not set — using the local dev store (.dev-data/kv.json).",
    );
  } else {
    throw new Error(
      "Upstash Redis is not configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.",
    );
  }

  scope[globalKey] = client;
  return client;
}

export async function getJSON<T>(key: string): Promise<T | null> {
  const raw = await kv().get(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function getManyJSON<T>(keys: string[]): Promise<(T | null)[]> {
  if (!keys.length) return [];
  const raw = await kv().mget(...keys);
  return raw.map((value) => {
    if (value === null) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  });
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  await kv().set(key, JSON.stringify(value));
}
