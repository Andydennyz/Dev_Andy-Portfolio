import { createFileRoute } from "@tanstack/react-router";
import { api } from "@/convex/_generated/api.js";
import { publicConvexClient } from "@/lib/convex-server.ts";

function errorResponse(message: string, status: number) {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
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

export const Route = createFileRoute("/downloads/$slug/download.apk")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const release = await publicConvexClient().query(
            api.content.getPublicAndroidReleaseBySlug,
            { slug: params.slug },
          );
          if (!release || !release.storageUrl) {
            return errorResponse("No Android release is published.", 404);
          }

          const apk = await fetch(release.storageUrl);
          if (!apk.ok || !apk.body) {
            console.error("Android APK storage returned an error.", {
              slug: params.slug,
              status: apk.status,
            });
            return errorResponse(
              "The Android release could not be downloaded.",
              502,
            );
          }

          const headers = new Headers({
            "Content-Type": "application/vnd.android.package-archive",
            "Content-Disposition": `attachment; filename="${params.slug}.apk"`,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "Access-Control-Allow-Origin": "*",
          });
          const contentLength = apk.headers.get("Content-Length");
          if (contentLength) headers.set("Content-Length", contentLength);
          return new Response(apk.body, { headers });
        } catch (reason) {
          console.error("Could not serve the Android APK.", reason);
          return errorResponse(
            "Download service temporarily unavailable.",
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
