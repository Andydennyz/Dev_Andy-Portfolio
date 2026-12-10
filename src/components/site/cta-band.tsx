import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/site/reveal.tsx";
import { Button } from "@/components/ui/button.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";

/** Closing call to action shared by the home, about, skills and projects pages. */
export default function CtaBand() {
  const { profile } = usePortfolioContent();
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
      <Reveal className="relative overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_top_right,oklch(0.5_0.2_282/0.45),transparent_60%),linear-gradient(to_bottom,var(--card),var(--background))] p-8 sm:p-14">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(1_0_0/0.04)_1px,transparent_1px)] bg-[size:48px_100%]" />
        <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-[11px] tracking-[0.25em] text-primary">
              $ ./hire --remote --onsite
            </p>
            <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Have a system to build, a network to fix, or a role to fill?
            </h2>
            <p className="text-muted-foreground">
              I'm open to software engineering, systems administration, network
              engineering and cybersecurity opportunities — remote or on-site.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              render={<Link to="/contact" />}
              nativeButton={false}
              size="lg"
              className="h-12 px-6 font-mono text-xs tracking-[0.2em] uppercase"
            >
              Get in touch <ArrowUpRight />
            </Button>
            <Button
              render={<a href={profile.cvUrl} target="_blank" rel="noopener noreferrer" />}
              nativeButton={false}
              size="lg"
              variant="secondary"
              className="h-12 border border-white/15 bg-white/[0.04] px-6 font-mono text-xs tracking-[0.2em] uppercase"
            >
              Download CV
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
