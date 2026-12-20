import { json } from "@/lib/api";
import { isProd, redisConfig, storageConfig } from "@/lib/env";

export const runtime = "nodejs";

export async function GET() {
  const redis = redisConfig();
  const storage = storageConfig();

  return json({
    ok: true,
    app: "forum-one",
    env: isProd() ? "production" : "development",
    redis: redis.url && redis.token ? "upstash" : isProd() ? "missing" : "dev-store",
    storage: storage.driver,
    bucket: storage.driver === "gcs" ? storage.bucket : null,
    prefix: storage.driver === "gcs" ? storage.prefix : null,
    time: new Date().toISOString(),
  });
}
