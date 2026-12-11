import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";
import FilterChips from "@/components/projects/filter-chips.tsx";
import ProjectGrid from "@/components/projects/project-grid.tsx";
import CtaBand from "@/components/site/cta-band.tsx";
import { Accent, Eyebrow } from "@/components/site/section-heading.tsx";
import { Input } from "@/components/ui/input.tsx";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  isPublicProject,
  type ProjectCategory,
  type ProjectStatus,
} from "@/lib/project-types.ts";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";

const categoryValues = ["all", ...Object.keys(CATEGORY_LABELS)] as [
  "all",
  ...ProjectCategory[],
];
const statusValues = ["all", ...Object.keys(STATUS_LABELS)] as [
  "all",
  ...ProjectStatus[],
];

export const Route = createFileRoute("/projects/")({
  validateSearch: z.object({
    category: z.enum(categoryValues).optional().catch(undefined),
    status: z.enum(statusValues).optional().catch(undefined),
    q: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Projects — Dennis Njoroge" },
      {
        name: "description",
        content:
          "Software, web, infrastructure and research projects by Dennis Njoroge: MediaDock, E-Commerce Luxe, YnomTech Billing, WireGuard infrastructure and more.",
      },
    ],
  }),
  component: ProjectsPage,
});

type CategoryFilter = (typeof categoryValues)[number];
type StatusFilter = (typeof statusValues)[number];

function ProjectsPage() {
  const { projects } = usePortfolioContent();
  const publicProjects = projects.filter(isPublicProject);
  const { category = "all", status = "all", q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();

  const update = (next: { category?: CategoryFilter; status?: StatusFilter; q?: string }) => {
    void navigate({
      search: (prev) => ({ ...prev, ...next }),
      replace: true,
      resetScroll: false,
    });
  };

  const query = q.trim().toLowerCase();
  const filtered = publicProjects.filter((project) => {
    if (category !== "all" && project.category !== category) return false;
    if (status !== "all" && project.status !== status) return false;
    if (!query) return true;
    return [project.name, project.tagline, project.description, ...project.technologies]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const categoryOptions = categoryValues
    .map((value) => ({
      value,
      label: value === "all" ? "All" : CATEGORY_LABELS[value],
      count:
        value === "all"
          ? publicProjects.length
          : publicProjects.filter((p) => p.category === value).length,
    }))
    // Hide categories with no projects yet; they appear once one is added.
    .filter((option) => option.count > 0);
  const statusOptions = statusValues.map((value) => ({
    value,
    label: value === "all" ? "Any" : STATUS_LABELS[value],
  }));

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
        <div className="max-w-3xl space-y-6">
          <Eyebrow>Selected work / 2024 — 2026</Eyebrow>
          <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-7xl">
            Projects &amp; <Accent>experiments.</Accent>
          </h1>
          <p className="text-lg text-muted-foreground">
            A collection of software, applications, infrastructure and technical
            experiments I've built.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-xl border border-white/10 bg-card/50 p-4 backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <FilterChips
              label="Type"
              options={categoryOptions}
              value={category}
              onChange={(value) => update({ category: value === "all" ? undefined : value })}
            />
            <FilterChips
              label="State"
              options={statusOptions}
              value={status}
              onChange={(value) => update({ status: value === "all" ? undefined : value })}
            />
          </div>
          <div className="relative lg:w-72">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => update({ q: e.target.value || undefined })}
              placeholder="grep react, wireguard…"
              className="h-10 pl-9 font-mono text-sm"
              aria-label="Search projects"
            />
          </div>
        </div>
        <p className="pb-5 font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
          {filtered.length} / {publicProjects.length} RESULTS
        </p>
        <ProjectGrid projects={filtered} />
      </section>
      <CtaBand />
    </>
  );
}
