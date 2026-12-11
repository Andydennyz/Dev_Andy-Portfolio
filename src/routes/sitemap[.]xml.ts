import { createFileRoute } from "@tanstack/react-router";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api.js";
import { projects } from "@/lib/projects.ts";
import { site } from "@/lib/site.ts";

const xmlEscapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => xmlEscapes[character] ?? character);
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const convexUrl = import.meta.env.VITE_CONVEX_URL;
        if (!convexUrl) {
          return new Response("Convex is not configured.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          });
        }

        const client = new ConvexHttpClient(convexUrl);
        const [projectSlugs, articleSlugs] = await Promise.all([
          client.query(api.content.getPublicProjectSlugs, {}),
          client.query(api.articles.getPublicArticleSlugs, {}),
        ]);
        const slugs = projectSlugs ?? projects.map((project) => project.slug);
        const paths = [
          "/",
          "/about",
          "/skills",
          "/projects",
          "/writing",
          "/contact",
          ...slugs.map((slug) => `/projects/${slug}`),
          ...articleSlugs.map((slug) => `/writing/${slug}`),
        ];
        const entries = paths
          .map((path) => {
            const location = escapeXml(new URL(path, site.url).toString());
            return `<url><loc>${location}</loc></url>`;
          })
          .join("");
        const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;

        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
