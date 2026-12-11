import { createFileRoute } from "@tanstack/react-router";
import { site } from "@/lib/site.ts";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response(
          [
            "User-agent: *",
            "Allow: /",
            "Disallow: /manage",
            "Disallow: /inbox",
            "Disallow: /auth/",
            `Sitemap: ${site.url}/sitemap.xml`,
            "",
          ].join("\n"),
          {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          },
        ),
    },
  },
});
