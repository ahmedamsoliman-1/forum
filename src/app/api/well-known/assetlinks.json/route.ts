import { NextResponse } from "next/server";
import { androidFingerprints, androidPackage } from "@/lib/env";

/** App links for the Android companion. */
export async function GET() {
  const fingerprints = androidFingerprints();

  const body = fingerprints.length
    ? [
        {
          relation: ["delegate_permission/common.handle_all_urls"],
          target: {
            namespace: "android_app",
            package_name: androidPackage(),
            sha256_cert_fingerprints: fingerprints,
          },
        },
      ]
    : [];

  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
