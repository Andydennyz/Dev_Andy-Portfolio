import { cn } from "@/lib/utils.ts";

type TerminalWindowProps = {
  title: string;
  live?: boolean;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
};

/** A macOS-style terminal frame used for skills, stacks and project previews. */
export default function TerminalWindow({
  title,
  live = false,
  className,
  bodyClassName,
  children,
}: TerminalWindowProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-white/10 bg-[oklch(0.14_0.014_285/0.85)] shadow-[0_30px_80px_-30px_oklch(0.5_0.2_282/0.55)] backdrop-blur-xl",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span className="flex-1 truncate text-center font-mono text-[11px] text-muted-foreground">
          {title}
        </span>
        {live ? (
          <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            LIVE
          </span>
        ) : (
          <span className="w-9" />
        )}
      </div>
      <div className={cn("p-5 font-mono text-[13px]", bodyClassName)}>
        {children}
      </div>
    </div>
  );
}
