import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import { GithubLogo } from "@phosphor-icons/react";
import ProjectGallery from "@/components/projects/project-gallery.tsx";
import ProjectStatus from "@/components/projects/project-status.tsx";
import CtaBand from "@/components/site/cta-band.tsx";
import Reveal from "@/components/site/reveal.tsx";
import { Eyebrow } from "@/components/site/section-heading.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { Button } from "@/components/ui/button.tsx";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/project-types.ts";
import { getProject, projects } from "@/lib/projects.ts";

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => {
    const project = getProject(params.slug);
    if (!project) throw notFound();
    return { title: project.name, description: project.description };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Project"} — Dennis Njoroge` },
      { name: "description", content: loaderData?.description ?? "" },
      { property: "og:title", content: loaderData?.title ?? "Project" },
    ],
  }),
  component: ProjectDetailsPage,
});

function ProjectDetailsPage() {
  const { slug } = Route.useParams();
  const project = getProject(slug);
  if (!project) throw notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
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
              {String(index + 1).padStart(2, "0")} / ~/{project.codename}
            </Eyebrow>
            <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-6xl">
              {project.name}
            </h1>
            <p className="text-xl text-foreground/80">{project.tagline}</p>
            <div className="flex flex-wrap items-center gap-3">
              <ProjectStatus status={project.status} />
              {live ? (
                <Button
                  render={<a href={live.url} target="_blank" rel="noopener noreferrer" />}
                  nativeButton={false}
                  className="font-mono text-xs tracking-[0.15em] uppercase"
                >
                  <Globe /> Visit live site <ArrowUpRight />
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
      </section>
      <CtaBand />
    </>
  );
}
