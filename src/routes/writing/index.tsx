import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { useState } from "react";
import { ArrowUpRight, CalendarDays, Clock3 } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import FilterChips from "@/components/projects/filter-chips.tsx";
import { Accent, Eyebrow } from "@/components/site/section-heading.tsx";
import { site } from "@/lib/site.ts";

export const Route = createFileRoute("/writing/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(
      convexQuery(api.articles.getPublicArticles, {}),
    ),
  head: () => ({
    links: [{ rel: "canonical", href: `${site.url}/writing` }],
    meta: [
      { title: "Technical Writing — Dennis Njoroge" },
      {
        name: "description",
        content:
          "Technical notes and field writeups on networking, Linux, infrastructure, and security labs by Dennis Njoroge.",
      },
      { property: "og:title", content: "Technical Writing — Dennis Njoroge" },
      {
        property: "og:description",
        content:
          "Practical notes on networking, Linux, infrastructure, and security labs.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${site.url}/writing` },
    ],
  }),
  component: WritingPage,
});

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function WritingPage() {
  const articles = useQuery(api.articles.getPublicArticles, {});
  const [selectedTag, setSelectedTag] = useState("all");

  if (articles === undefined) {
    return (
      <section className="mx-auto max-w-7xl space-y-6 px-5 pt-16 pb-24 sm:px-8">
        <div className="h-4 w-36 animate-pulse rounded bg-white/10" />
        <div className="h-14 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="h-48 animate-pulse rounded-xl border border-white/10 bg-card/40" />
      </section>
    );
  }

  const tags = Array.from(new Set(articles.flatMap((article) => article.tags)))
    .sort((a, b) => a.localeCompare(b))
    .map((tag) => ({
      value: `tag:${tag}`,
      label: tag,
      count: articles.filter((article) => article.tags.includes(tag)).length,
    }));
  const filtered =
    selectedTag === "all"
      ? articles
      : articles.filter((article) =>
          article.tags.includes(selectedTag.slice("tag:".length)),
        );

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
        <div className="max-w-3xl space-y-6">
          <Eyebrow>Field notes / network · linux · security</Eyebrow>
          <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-7xl">
            Technical <Accent>writing.</Accent>
          </h1>
          <p className="text-lg text-muted-foreground">
            Practical writeups from building, troubleshooting, and learning
            across networks, Linux systems, and security labs.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        {articles.length > 0 ? (
          <div className="mb-8 rounded-xl border border-white/10 bg-card/50 p-4">
            <FilterChips
              label="Topic"
              options={[
                { value: "all", label: "All", count: articles.length },
                ...tags,
              ]}
              value={selectedTag}
              onChange={setSelectedTag}
            />
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-card/30 px-6 py-16 text-center">
            <p className="font-mono text-xs tracking-[0.2em] text-primary uppercase">
              No field notes yet
            </p>
            <h2 className="mt-3 text-2xl font-semibold">
              The next writeup is in progress.
            </h2>
            <p className="mt-2 text-muted-foreground">
              Check back soon for practical technical notes and lab reports.
            </p>
          </div>
        ) : (
          <>
            <p className="pb-5 font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "ARTICLE" : "ARTICLES"}
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((article) => (
                <Link
                  key={article.slug}
                  to="/writing/$slug"
                  params={{ slug: article.slug }}
                  className="group flex min-h-64 flex-col rounded-xl border border-white/10 bg-card/50 p-6 transition-colors hover:border-primary/40 hover:bg-card/80"
                >
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 font-mono text-[10px] tracking-wide text-primary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold tracking-tight text-balance group-hover:text-primary">
                    {article.title}
                  </h2>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {article.excerpt}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6 font-mono text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" />
                      {formatDate(article.publishedAt)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5" />
                      {article.readingMinutes} min read
                    </span>
                    <ArrowUpRight className="size-4 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}
