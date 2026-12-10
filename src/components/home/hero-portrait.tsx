import { motion } from "motion/react";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import { cn } from "@/lib/utils.ts";

// A holographic portrait "node" that plugs into the 3D network behind it.
export default function HeroPortrait({ className }: { className?: string }) {
  const { profile } = usePortfolioContent();
  return (
    <div className={cn("relative size-36 sm:size-44", className)}>
      {/* Outer glow */}
      <div className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,oklch(0.63_0.2_282/0.45),transparent_70%)] blur-xl" />

      {/* Rotating orbit rings */}
      <motion.div
        className="absolute -inset-3 rounded-full border border-dashed border-primary/50"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-primary shadow-[0_0_12px_oklch(0.63_0.2_282)]" />
      </motion.div>
      <motion.div
        className="absolute -inset-6 rounded-full border border-white/10"
        animate={{ rotate: -360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute -top-1 left-1/2 size-1.5 rounded-full bg-[oklch(0.8_0.13_195)] shadow-[0_0_10px_oklch(0.8_0.13_195)]" />
      </motion.div>

      {/* Portrait */}
      <div className="relative size-full overflow-hidden rounded-full border-2 border-primary/60 bg-card shadow-[0_0_60px_-10px_oklch(0.63_0.2_282)]">
        <img
          src={profile.photoUrl}
          alt="Portrait of Dennis Njoroge"
          width={176}
          height={176}
          className="size-full scale-125 object-cover object-[50%_28%] grayscale contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/35 via-transparent to-transparent mix-blend-screen" />
        {/* Scanline sweep */}
        <motion.div
          className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-white/15 to-transparent"
          initial={{ top: "-20%" }}
          animate={{ top: "110%" }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
        />
      </div>

      {/* Node label */}
      <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-background/90 px-2.5 py-1 font-mono text-[9px] tracking-[0.25em] whitespace-nowrap text-foreground backdrop-blur">
        <span className="mr-1.5 inline-block size-1.5 rounded-full bg-[oklch(0.82_0.15_150)]" />
        NODE · DN-01
      </span>
    </div>
  );
}
