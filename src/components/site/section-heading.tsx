import { cn } from "@/lib/utils.ts";

type EyebrowProps = { children: React.ReactNode; className?: string };

/** Mono, letter-spaced label prefixed with a dash: "— SOFTWARE ENGINEER". */
export function Eyebrow({ children, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] tracking-[0.25em] text-muted-foreground uppercase",
        className,
      )}
    >
      <span className="h-px w-5 bg-primary" />
      {children}
    </p>
  );
}

type SectionHeadingProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl space-y-4", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="text-lg text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}

/** Italic serif accent used inside headings. */
export function Accent({ children }: { children: React.ReactNode }) {
  return (
    <em className="bg-gradient-to-r from-[oklch(0.78_0.13_290)] to-primary bg-clip-text pr-1 font-serif font-normal text-transparent italic">
      {children}
    </em>
  );
}
