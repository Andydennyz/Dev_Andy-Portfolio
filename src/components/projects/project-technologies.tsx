type ProjectTechnologiesProps = {
  technologies: string[];
  limit?: number;
};

export default function ProjectTechnologies({
  technologies,
  limit = 4,
}: ProjectTechnologiesProps) {
  const visible = technologies.slice(0, limit);
  const remaining = technologies.length - visible.length;
  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((tech) => (
        <span
          key={tech}
          className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-foreground/75"
        >
          {tech}
        </span>
      ))}
      {remaining > 0 ? (
        <span className="rounded-md bg-primary/15 px-2 py-0.5 font-mono text-[11px] text-primary">
          +{remaining}
        </span>
      ) : null}
    </div>
  );
}
