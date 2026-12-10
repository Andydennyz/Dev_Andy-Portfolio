import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import HeroScene from "@/components/three/hero-scene.tsx";
import HeroPortrait from "./hero-portrait.tsx";
import TypedRoles from "./typed-roles.tsx";
import SignalBar from "@/components/site/signal-bar.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { Eyebrow } from "@/components/site/section-heading.tsx";
import { Button } from "@/components/ui/button.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";

const EASE = [0.22, 1, 0.36, 1] as const;

// Above-the-fold content starts visible (no opacity 0) and only slides in.
const rise = (delay: number) => ({
  initial: { y: 18 },
  animate: { y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

function MetaBar({ location, name }: { location: string; name: string }) {
  return (
    <div className="flex items-center justify-between border-y border-white/10 py-3 font-mono text-[10px] tracking-[0.25em] text-muted-foreground sm:text-[11px]">
      <span className="truncate">
        <span className="text-foreground">{name.toUpperCase().replace(/\s+/g, ".")}</span>
        <span className="hidden sm:inline"> / NO. 001 / PORTFOLIO / {location}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-foreground">
        <span className="size-1.5 animate-pulse rounded-full bg-primary" />
        AVAILABLE FOR HIRE
      </span>
    </div>
  );
}

function StackTerminal({ signals }: { signals: Array<{ name: string; level: number }> }) {
  return (
    <TerminalWindow title="~/dennis/stack" live>
      <p className="text-foreground">
        <span className="text-primary">$</span> cat skills.toml
      </p>
      <p className="pt-1 pb-4 text-[11px] text-muted-foreground"># read-only · live signals</p>
      <div className="space-y-2.5">
        {signals.map((signal, i) => (
          <SignalBar key={signal.name} name={signal.name} level={signal.level} index={i} />
        ))}
      </div>
      <div className="my-4 h-px w-2/3 bg-white/10" />
      <p className="flex items-center gap-2 text-foreground">
        <span className="size-2 rounded-full bg-primary" />
        status: open to remote &amp; on-site roles
      </p>
      <p className="pt-2 text-[12px] text-muted-foreground">
        uptime: <span className="text-foreground">2 yrs in industry</span>
        <motion.span
          className="ml-1 inline-block h-3.5 w-2 translate-y-0.5 bg-foreground/80"
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      </p>
    </TerminalWindow>
  );
}

export default function Hero() {
  const { profile, stats, heroSignals } = usePortfolioContent();
  return (
    <section className="relative overflow-hidden">
      {/* 3D network core floats behind the right column */}
      <HeroScene className="pointer-events-none absolute inset-y-0 right-[-20%] w-full opacity-70 md:right-[-8%] md:w-[70%] md:opacity-100" />

      <div className="relative mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <MetaBar location={profile.location} name={`${profile.firstName} ${profile.lastName}`} />

        <div className="grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <div className="space-y-8">
            <motion.div {...rise(0)}>
              <Eyebrow>Multidisciplinary IT Professional</Eyebrow>
            </motion.div>
            <motion.h1
              {...rise(0.08)}
              className="text-6xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-7xl lg:text-8xl"
            >
              From cable
              <br />
              <em className="bg-gradient-to-r from-white via-[oklch(0.8_0.12_290)] to-primary bg-clip-text pr-2 font-serif font-normal text-transparent italic">
                to code.
              </em>
            </motion.h1>

            <motion.div {...rise(0.16)} className="space-y-2">
              <p className="flex flex-wrap items-center gap-x-3 text-base font-medium">
                <span className="h-px w-8 bg-foreground/60" />
                {profile.firstName} {profile.lastName}
                <span className="text-muted-foreground">·</span>
                <span className="text-foreground/80">Software · Systems · Networks</span>
              </p>
              <p className="pl-11 font-mono text-[11px] tracking-[0.2em] text-muted-foreground">
                KENYA · IN INDUSTRY SINCE {profile.since} · LINUX NATIVE
              </p>
            </motion.div>

            <motion.div {...rise(0.19)}>
              <TypedRoles roles={profile.roles} />
            </motion.div>

            <motion.p {...rise(0.22)} className="max-w-xl text-lg leading-relaxed text-foreground/75">
              I build software, administer Linux servers and engineer the networks
              that carry it all. React and Python on the application side, WireGuard,
              FreeRADIUS and Ubuntu on the infrastructure side — with a growing focus
              on cybersecurity.
            </motion.p>

            <motion.div {...rise(0.3)} className="flex flex-wrap gap-3">
              <Button
                render={<Link to="/contact" />}
                nativeButton={false}
                size="lg"
                className="h-12 rounded-md px-6 font-mono text-xs tracking-[0.2em] uppercase shadow-[0_10px_40px_-10px_oklch(0.63_0.2_282)]"
              >
                Start a conversation <ArrowUpRight />
              </Button>
              <Button
                render={<Link to="/projects" />}
                nativeButton={false}
                size="lg"
                variant="secondary"
                className="h-12 rounded-md border border-white/15 bg-white/[0.03] px-6 font-mono text-xs tracking-[0.2em] uppercase hover:bg-white/[0.08]"
              >
                See my work <ArrowDown />
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ y: 30, rotateX: 8 }}
            animate={{ y: 0, rotateX: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: EASE }}
            style={{ perspective: 1200 }}
            className="relative pt-28 sm:pt-32"
          >
            {/* Portrait node overlaps the terminal's top edge */}
            <HeroPortrait className="absolute top-0 right-6 z-10 sm:right-10" />
            <StackTerminal signals={heroSignals} />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 border-t border-white/10 md:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className="flex items-baseline gap-3 border-white/10 py-6 pl-1 md:border-l md:pl-6 md:first:border-l-0 md:first:pl-1"
            >
              <motion.span
                {...rise(0.35 + i * 0.06)}
                className="text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                {stat.value}
              </motion.span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
