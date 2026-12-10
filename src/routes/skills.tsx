import { createFileRoute } from "@tanstack/react-router";
import CtaBand from "@/components/site/cta-band.tsx";
import Reveal from "@/components/site/reveal.tsx";
import { Accent, Eyebrow } from "@/components/site/section-heading.tsx";
import SignalBar from "@/components/site/signal-bar.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";

export const Route = createFileRoute("/skills")({
  head: () => ({
    meta: [
      { title: "Skills — Dennis Njoroge" },
      {
        name: "description",
        content:
          "Software development, Linux systems administration, networking, cybersecurity and automation skills of Dennis Njoroge.",
      },
    ],
  }),
  component: SkillsPage,
});

function SkillsPage() {
  const { skillDomains } = usePortfolioContent();
  const toolCount = skillDomains.reduce((sum, d) => sum + d.tools.length, 0);
  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-12 sm:px-8">
        <div className="max-w-3xl space-y-6">
          <Eyebrow>Skills / ls ~/skills</Eyebrow>
          <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-7xl">
            The full <Accent>stack</Accent>, literally.
          </h1>
          <p className="text-lg text-muted-foreground">
            {skillDomains.length} domains and {toolCount}+ tools — from React
            components down to WireGuard tunnels and Wi-Fi radios.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-24 sm:px-8 lg:grid-cols-2">
        {skillDomains.map((domain, i) => (
          <Reveal
            key={domain.id}
            delay={(i % 2) * 0.08}
            visible={i < 3}
            className={i === 0 ? "lg:col-span-2" : undefined}
          >
            <TerminalWindow title={domain.path} live={i === 0} className="h-full">
              <div className={i === 0 ? "grid gap-8 lg:grid-cols-2" : "space-y-6"}>
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      0{i + 1} / {domain.id}
                    </p>
                    <h2 className="pt-2 font-sans text-2xl font-semibold tracking-tight">
                      {domain.title}
                    </h2>
                    <p className="pt-2 font-sans text-sm text-muted-foreground">
                      {domain.blurb}
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    {domain.signals.map((signal, j) => (
                      <SignalBar key={signal.name} name={signal.name} level={signal.level} index={j} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="pb-3 text-[11px] text-muted-foreground">
                    <span className="text-primary">$</span> ls ./tools
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {domain.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[12px] text-foreground/85 transition-colors hover:border-primary/50 hover:text-foreground"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </TerminalWindow>
          </Reveal>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
