import { cn } from "@/lib/utils.ts";

type Option<T extends string> = { value: T; label: string; count?: number };

type FilterChipsProps<T extends string> = {
  label: string;
  options: Array<Option<T>>;
  value: T;
  onChange: (value: T) => void;
};

/** A row of toggle chips used for category and status filters. */
export default function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="pr-1 font-mono text-[10px] tracking-[0.25em] text-muted-foreground uppercase">
        {label}
      </span>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] tracking-wider transition-all",
              active
                ? "border-primary bg-primary/20 text-foreground shadow-[0_0_20px_-6px_oklch(0.63_0.2_282)]"
                : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground",
            )}
          >
            {option.label}
            {option.count !== undefined ? (
              <span className="pl-1.5 text-muted-foreground">{option.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
