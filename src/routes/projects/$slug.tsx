import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Download, Globe } from "lucide-react";
import { GithubLogo } from "@phosphor-icons/react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import ProjectGallery from "@/components/projects/project-gallery.tsx";
import ProjectShareActions from "@/components/projects/project-share-actions.tsx";
import ProjectStatus from "@/components/projects/project-status.tsx";
import CtaBand from "@/components/site/cta-band.tsx";
import Reveal from "@/components/site/reveal.tsx";
import { Eyebrow } from "@/components/site/section-heading.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { Button } from "@/components/ui/button.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import { getProject } from "@/lib/projects.ts";
import {
  CATEGORY_LABELS,
  isPublicProject,
  STATUS_LABELS,
  type Project,
} from "@/lib/project-types.ts";
import { site } from "@/lib/site.ts";

export const Route = createFileRoute("/projects/$slug")({
  loader: async ({ context, params }) => {
    const [content, project] = await Promise.all([
      context.queryClient.ensureQueryData(
        convexQuery(api.content.getPublicContent, {}),
      ),
      context.queryClient.ensureQueryData(
        convexQuery(api.content.getPublicProjectBySlug, { slug: params.slug }),
      ),
    ]);
    return { hasManagedContent: content !== null, project };
  },
  head: ({ loaderData, params }) => {
    const project =
      loaderData?.project ??
      (!loaderData?.hasManagedContent ? getProject(params.slug) : undefined);
    if (!project) {
      return {
        meta: [
          { title: "Project — Dennis Njoroge" },
          {
            name: "description",
            content: "Project details and selected work by Dennis Njoroge.",
          },
          { property: "og:title", content: "Project — Dennis Njoroge" },
        ],
      };
    }

    const title = `${project.name} — Dennis Njoroge`;
    const description = project.tagline || project.description;
    const image = project.images[0];
    const imageUrl =
      project.socialImage ||
      (image ? ("src" in image ? image.src : image.url) : undefined);
    const imageAlt = project.socialImage
      ? `${project.name} preview`
      : (image?.alt ?? project.name);

    return {
      links: [
        {
          rel: "canonical",
          href: `${site.url}/projects/${params.slug}`,
        },
      ],
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `${site.url}/projects/${params.slug}` },
        ...(imageUrl
          ? [
              { property: "og:image", content: imageUrl },
              { property: "og:image:alt", content: imageAlt },
            ]
          : []),
        {
          name: "twitter:card",
          content: imageUrl ? "summary_large_image" : "summary",
        },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(imageUrl ? [{ name: "twitter:image", content: imageUrl }] : []),
        ...(project.visibility === "unlisted"
          ? [{ name: "robots", content: "noindex, nofollow" }]
          : []),
      ],
    };
  },
  component: ProjectDetailsPage,
});

function ProjectDetailsPage() {
  const { slug } = Route.useParams();
  const projectResult = useQuery(api.content.getPublicProjectBySlug, { slug });
  const { isLoaded, hasManagedContent, projects } = usePortfolioContent();
  const project: Project | undefined = projectResult
    ? {
        ...projectResult,
        images: projectResult.images.map((image) => ({
          src: image.type === "storage" ? image.url ?? "" : image.url,
          alt: image.alt,
          caption: image.caption,
        })),
      }
    : projectResult === null && isLoaded && !hasManagedContent
      ? getProject(slug)
      : undefined;
  if (!project) {
    if (!isLoaded || projectResult === undefined) return null;
    throw notFound();
  }

  const publicProjects = projects.filter(isPublicProject);
  const projectIndex = publicProjects.findIndex((item) => item.slug === slug);
  const next =
    publicProjects.length === 0
      ? undefined
      : publicProjects[
          projectIndex < 0
            ? 0
            : (projectIndex + 1) % publicProjects.length
        ];
  const index = projectIndex < 0 ? undefined : projectIndex + 1;
  const github = project.links.find((link) => link.type === "github");
  const live = project.links.find((link) => link.type === "live");

  const meta = [
    ["category", CATEGORY_LABELS[project.category]],
    ["status", STATUS_LABELS[project.status]],
    ["year", String(project.year)],
    ["stack", `${project.technologies.length} technologies`],
  ];

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:px-8">
        <Link
          to="/projects"
          className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All projects
        </Link>

        <div className="grid gap-12 pt-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-7">
            <Eyebrow>
              {index ? `${String(index).padStart(2, "0")} / ` : ""}~/
              {project.codename}
            </Eyebrow>
            <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-6xl">
              {project.name}
            </h1>
            <p className="text-xl text-foreground/80">{project.tagline}</p>
            <div className="flex flex-wrap items-center gap-3">
              <ProjectStatus status={project.status} />
              <ProjectShareActions title={project.name} text={project.tagline} />
              {live ? (
                <Button
                  render={<a href={live.url} target="_blank" rel="noopener noreferrer" />}
                  nativeButton={false}
                  className="font-mono text-xs tracking-[0.15em] uppercase"
                >
                  <Globe /> Visit live site <ArrowUpRight />
                </Button>
              ) : null}
              {project.category === "software" && project.androidRelease ? (
                <Button
                  render={<a href={`/downloads/${encodeURIComponent(project.slug)}/download.apk`} />}
                  nativeButton={false}
                  variant="secondary"
                  className="font-mono text-xs tracking-[0.15em] uppercase"
                >
                  <Download /> Download Android app
                  <span className="text-[10px] text-muted-foreground">
                    v{project.androidRelease.versionName}
                  </span>
                </Button>
              ) : null}
              {github ? (
                <Button
                  render={<a href={github.url} target="_blank" rel="noopener noreferrer" />}
                  nativeButton={false}
                  variant={live ? "secondary" : "default"}
                  className="font-mono text-xs tracking-[0.15em] uppercase"
                >
                  <GithubLogo size={16} /> View on GitHub <ArrowUpRight />
                </Button>
              ) : live ? null : (
                <span className="font-mono text-[11px] text-muted-foreground">
                  # private / client infrastructure
                </span>
              )}
            </div>
            <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          </div>

          <TerminalWindow title={`~/${project.codename}/manifest`} live={project.status === "live"}>
            <p>
              <span className="text-primary">$</span> cat manifest.json
            </p>
            <dl className="mt-4 space-y-2.5 text-[12px]">
              {meta.map(([key, value]) => (
                <div key={key} className="grid grid-cols-[6rem_1fr] gap-3">
                  <dt className="text-muted-foreground">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
              {project.technologies.map((tech) => (
                <span key={tech} className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] text-foreground/90">
                  {tech}
                </span>
              ))}
            </div>
          </TerminalWindow>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <Reveal className="pb-6">
          <ProjectGallery images={project.images} codename={project.codename} />
        </Reveal>
        <Reveal className="rounded-xl border border-white/10 bg-card/60 p-6 sm:p-10">
          <p className="font-mono text-[11px] tracking-[0.25em] text-muted-foreground uppercase">
            Key contributions
          </p>
          <ol className="grid gap-x-10 gap-y-5 pt-6 md:grid-cols-2">
            {project.highlights.map((item, i) => (
              <li key={item} className="flex gap-4 border-t border-white/10 pt-5">
                <span className="font-mono text-sm text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-foreground/85">{item}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        {next && next.slug !== project.slug ? (
          <Link
            to="/projects/$slug"
            params={{ slug: next.slug }}
            className="group mt-6 flex cursor-pointer items-center justify-between rounded-xl border border-white/10 p-6 transition-colors hover:border-primary/50 hover:bg-card/50"
          >
            <span>
              <span className="block font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                Next project
              </span>
              <span className="block pt-1 text-xl font-semibold">{next.name}</span>
            </span>
            <ArrowRight className="size-6 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        ) : null}
      </section>
      <CtaBand />
    </>
  );
}
