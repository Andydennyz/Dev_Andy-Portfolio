import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Download, Globe, Star } from "lucide-react";
import { GithubLogo } from "@phosphor-icons/react";
import type { Project } from "@/lib/project-types.ts";
import { CATEGORY_LABELS } from "@/lib/project-types.ts";
import ProjectStatus from "./project-status.tsx";
import ProjectTechnologies from "./project-technologies.tsx";

type ProjectCardProps = { project: Project; index: number };

/** Project card with a pointer-driven 3D tilt and glow. */
export default function ProjectCard({ project, index }: ProjectCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });
  const glowX = useTransform(px, (v) => `${v * 100}%`);
  const glowY = useTransform(py, (v) => `${v * 100}%`);
  const glow = useTransform(
    [glowX, glowY],
    ([x, y]) =>
      `radial-gradient(400px circle at ${String(x)} ${String(y)}, oklch(0.63 0.2 282 / 0.18), transparent 60%)`,
  );

  const github = project.links.find((link) => link.type === "github");
  const live = project.links.find((link) => link.type === "live");
  const thumbnail = project.images[0];
  const number = String(index + 1).padStart(2, "0");

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] as const }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <motion.article
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-card/70 backdrop-blur-sm transition-colors hover:border-primary/40"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: glow }}
        />

        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-[11px] text-muted-foreground">
          <span>
            <span className="text-primary">{number}</span> / ~/{project.codename}
          </span>
          <span>
            {CATEGORY_LABELS[project.category]} · {project.year}
          </span>
        </div>

        {thumbnail ? (
          <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10">
            <img
              src={thumbnail.src}
              alt={thumbnail.alt}
              loading="lazy"
              className="size-full object-cover opacity-85 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
            {project.images.length > 1 ? (
              <span className="absolute right-3 bottom-3 rounded-md border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white/85 backdrop-blur">
                +{project.images.length - 1} screens
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="relative flex flex-1 flex-col gap-4 p-5" style={{ transform: "translateZ(30px)" }}>
          <div className="flex items-center gap-2">
            <ProjectStatus status={project.status} />
            {project.featured ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
                <Star className="size-3 fill-current" /> Featured
              </span>
            ) : null}
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold tracking-tight">{project.name}</h3>
            <p className="text-sm text-foreground/80">{project.tagline}</p>
            <p className="line-clamp-3 text-sm text-muted-foreground">{project.description}</p>
          </div>
          <div className="mt-auto space-y-4">
            <ProjectTechnologies technologies={project.technologies} />
            <div className="flex items-center justify-between border-t border-white/10 pt-4">
              <Link
                to="/projects/$slug"
                params={{ slug: project.slug }}
                className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs tracking-[0.15em] text-foreground uppercase transition-colors after:absolute after:inset-0 hover:text-primary"
              >
                Explore project
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <div className="flex items-center gap-2">
              {project.category === "software" && project.androidRelease ? (
                <a
                  href={`/downloads/${encodeURIComponent(project.slug)}/download.apk`}
                  aria-label={`Download ${project.name} for Android`}
                  className="relative z-10 grid size-8 cursor-pointer place-items-center rounded-md border border-white/10 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  <Download className="size-4" />
                </a>
              ) : null}
              {live ? (
                <a
                  href={live.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit the live ${project.name} site`}
                  className="relative z-10 grid size-8 cursor-pointer place-items-center rounded-md border border-white/10 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  <Globe className="size-4" />
                </a>
              ) : null}
              {github ? (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.name} on GitHub`}
                  className="relative z-10 grid size-8 cursor-pointer place-items-center rounded-md border border-white/10 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                >
                  <GithubLogo size={16} />
                </a>
              ) : null}
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
