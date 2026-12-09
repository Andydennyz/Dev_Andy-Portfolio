import { motion } from "motion/react";

type SignalBarProps = {
  name: string;
  level: number;
  index?: number;
};

/** One `name ████░░ 90%` row of a terminal skill readout. */
export default function SignalBar({ name, level, index = 0 }: SignalBarProps) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-[12px]">
      <span className="truncate text-foreground/85">{name}</span>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary via-[oklch(0.75_0.14_290)] to-white"
          initial={{ width: 0 }}
          whileInView={{ width: `${level}%` }}
          viewport={{ once: true }}
          transition={{
            duration: 1.1,
            delay: 0.15 + index * 0.08,
            ease: [0.22, 1, 0.36, 1] as const,
          }}
        />
      </div>
      <span className="text-right text-muted-foreground">{level}%</span>
    </div>
  );
}
