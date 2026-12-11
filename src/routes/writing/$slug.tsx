import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { ArrowLeft, CalendarDays, Clock3 } from "lucide-react";
import { api } from "@/convex/_generated/api.js";
import ProjectShareActions from "@/components/projects/project-share-actions.tsx";
import MarkdownContent from "@/components/writing/markdown-content.tsx";
import { site } from "@/lib/site.ts";

export const Route = createFileRoute("/writing/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      convexQuery(api.articles.getPublicArticleBySlug, {
        slug: params.slug,
      }),
    ),
  head: ({ loaderData, params }) => {
    const article = loaderData;
    if (!article) {
      return {
        meta: [
          { title: "Article — Dennis Njoroge" },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    }

    const title = `${article.title} — Dennis Njoroge`;
    const description = article.excerpt
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const canonical = `${site.url}/writing/${params.slug}`;
    return {
      links: [{ rel: "canonical", href: canonical }],
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonical },
        {
          property: "article:published_time",
          content: new Date(article.publishedAt).toISOString(),
        },
        ...article.tags.map((tag) => ({
          property: "article:tag",
          content: tag,
        })),
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(article.visibility === "unlisted"
          ? [{ name: "robots", content: "noindex, nofollow" }]
          : []),
      ],
    };
  },
  component: ArticlePage,
});

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function ArticlePage() {
  const { slug } = Route.useParams();
  const initialArticle = Route.useLoaderData();
  const articleResult = useQuery(api.articles.getPublicArticleBySlug, { slug });
  const article = articleResult === undefined ? initialArticle : articleResult;

  if (article === null) throw notFound();
  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-5 pt-16 pb-24 sm:px-8">
        <div className="h-4 w-36 animate-pulse rounded bg-white/10" />
        <div className="mt-6 h-12 w-2/3 animate-pulse rounded bg-white/10" />
        <div className="mt-10 h-96 animate-pulse rounded-xl border border-white/10 bg-card/40" />
      </section>
    );
  }

  return (
    <article>
      <header className="mx-auto max-w-4xl px-5 pt-12 pb-10 sm:px-8 sm:pt-16">
        <Link
          to="/writing"
          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All writing
        </Link>

        <div className="mt-10 flex flex-wrap gap-2">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 font-mono text-[10px] tracking-wide text-primary"
            >
              {tag}
            </span>
          ))}
          {article.visibility === "unlisted" ? (
            <span className="rounded-full border border-amber-400/30 px-2.5 py-1 font-mono text-[10px] tracking-wide text-amber-200">
              UNLISTED
            </span>
          ) : null}
        </div>

        <h1 className="mt-6 text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl">
          {article.title}
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          {article.excerpt}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-4">
          <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              {formatDate(article.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 className="size-3.5" />
              {article.readingMinutes} min read
            </span>
          </div>
          <ProjectShareActions
            title={article.title}
            text={article.excerpt}
            entityLabel="Article"
          />
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 pb-24 sm:px-8">
        <MarkdownContent source={article.bodyMarkdown} />
        <div className="mt-16 border-t border-white/10 pt-8">
          <Link
            to="/writing"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-primary uppercase hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> More technical writing
          </Link>
        </div>
      </div>
    </article>
  );
}
