import { createFileRoute } from "@tanstack/react-router";
import { api } from "@/convex/_generated/api.js";
import { publicConvexClient } from "@/lib/convex-server.ts";
import { site } from "@/lib/site.ts";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

function preflightResponse() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export const Route = createFileRoute("/api/updates/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const release = await publicConvexClient().query(
            api.content.getPublicAndroidReleaseBySlug,
            { slug: params.slug },
          );
          if (!release || !release.storageUrl) {
            return jsonResponse(
              { error: "No Android release is published." },
              404,
            );
          }

          return jsonResponse({
            versionCode: release.versionCode,
            versionName: release.versionName,
            downloadUrl: new URL(
              `/downloads/${encodeURIComponent(params.slug)}/download.apk`,
              site.url,
            ).toString(),
            releaseNotes: release.releaseNotes,
          });
        } catch (reason) {
          console.error("Could not read the Android update manifest.", reason);
          return jsonResponse(
            { error: "Update service temporarily unavailable." },
            502,
          );
        }
      },
      OPTIONS: preflightResponse,
      ANY: () =>
        new Response(null, { status: 405, headers: { Allow: "GET, OPTIONS" } }),
    },
  },
});
