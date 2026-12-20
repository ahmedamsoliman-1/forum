import { NextResponse } from "next/server";
import { appleBundleId, appleTeamId } from "@/lib/env";

/** Universal links for the iOS companion. */
export async function GET() {
  const team = appleTeamId();
  const bundle = appleBundleId();

  const body = {
    applinks: team
      ? {
          apps: [],
          details: [
            {
              appID: `${team}.${bundle}`,
              paths: ["/t/*", "/p/*", "/questions", "/products"],
            },
          ],
        }
      : { apps: [], details: [] },
  };

  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
