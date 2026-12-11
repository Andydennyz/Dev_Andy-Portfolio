import { Link } from "@tanstack/react-router";
import ProjectGrid from "@/components/projects/project-grid.tsx";
import Reveal from "@/components/site/reveal.tsx";
import SectionHeading, { Accent } from "@/components/site/section-heading.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import { isPublicProject } from "@/lib/project-types.ts";

export default function FeaturedProjects() {
  const { projects } = usePortfolioContent();
  const publicProjects = projects.filter(isPublicProject);
  const featured = publicProjects.filter((project) => project.featured);
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <Reveal className="flex flex-col justify-between gap-6 pb-12 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="Selected work / 2024 — 2026"
          title={
            <>
              Projects &amp; <Accent>experiments.</Accent>
            </>
          }
        />
        <Link
          to="/projects"
          className="cursor-pointer font-mono text-xs tracking-[0.2em] text-primary uppercase hover:text-foreground"
        >
          All {publicProjects.length} projects →
        </Link>
      </Reveal>
      <ProjectGrid projects={featured} />
    </section>
  );
}
