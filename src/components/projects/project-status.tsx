import type { ProjectStatus as Status } from "@/lib/project-types.ts";
import { STATUS_LABELS } from "@/lib/project-types.ts";
import { cn } from "@/lib/utils.ts";

const DOT: Record<Status, string> = {
  live: "bg-emerald-400 shadow-[0_0_10px_var(--color-emerald-400)]",
  "in-development": "bg-amber-300 shadow-[0_0_10px_var(--color-amber-300)]",
  archived: "bg-muted-foreground",
};

export default function ProjectStatus({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-foreground/80 uppercase">
      <span className={cn("size-1.5 rounded-full", DOT[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}
