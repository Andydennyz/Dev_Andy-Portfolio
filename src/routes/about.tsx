import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, Languages, MapPin } from "lucide-react";
import CtaBand from "@/components/site/cta-band.tsx";
import Reveal from "@/components/site/reveal.tsx";
import SectionHeading, { Accent, Eyebrow } from "@/components/site/section-heading.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Dennis Njoroge" },
      {
        name: "description",
        content:
          "Experience, education and background of Dennis Njoroge, a Kenyan software developer, systems administrator and network engineer.",
      },
    ],
  }),
  component: AboutPage,
});

function Intro() {
  const { profile } = usePortfolioContent();
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 pt-16 pb-20 sm:px-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-8">
        <Eyebrow>About / whoami</Eyebrow>
        <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-7xl">
          One engineer, <Accent>every layer.</Accent>
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-foreground/80">
          {profile.summary}
        </p>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          I design, deploy and maintain network infrastructure, administer
          Linux-based systems, build billing management software and ship modern
          web applications. Outside of work I'm deep into cybersecurity, AI, cloud
          computing and algorithmic trading.
        </p>
      </div>
      <Reveal visible>
        <TerminalWindow title="~/dennis/whoami">
          <p>
            <span className="text-primary">$</span> whoami --verbose
          </p>
          <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-md border border-primary/30">
            <img
              src={profile.photoUrl}
              alt="Portrait of Dennis Njoroge"
              className="size-full object-cover object-[50%_22%] grayscale"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-primary/10" />
            <span className="absolute bottom-2 left-3 font-mono text-[10px] tracking-[0.2em] text-white/80">
              ID · VERIFIED
            </span>
          </div>
          <dl className="mt-4 space-y-2.5 text-[12px]">
            {[
              ["name", `${profile.firstName} ${profile.lastName}`],
              ["handle", `@${profile.handle}`],
              ["nationality", "Kenyan"],
              ["based", profile.base],
              ["roles", "5 disciplines"],
              ["languages", profile.languages.join(", ")],
              ["status", "available_for_hire"],
            ].map(([key, value]) => (
              <div key={key} className="grid grid-cols-[7rem_1fr] gap-3">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 border-t border-white/10 pt-4 text-[12px] text-muted-foreground">
            # {profile.objective}
          </div>
        </TerminalWindow>
      </Reveal>
    </section>
  );
}

function Timeline() {
  const { education, experience } = usePortfolioContent();
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <SectionHeading
        eyebrow="Experience / git log"
        title={
          <>
            Where I've <Accent>shipped.</Accent>
          </>
        }
      />
      <ol className="relative mt-14 space-y-10 border-l border-white/10 pl-8 sm:pl-12">
        {experience.map((job, i) => (
          <Reveal key={job.company} delay={i * 0.1}>
            <li className="relative">
              <span className="absolute top-2 -left-[calc(2rem+5px)] size-2.5 rounded-full bg-primary shadow-[0_0_0_4px_var(--background),0_0_20px_oklch(0.63_0.2_282)] sm:-left-[calc(3rem+5px)]" />
              <div className="rounded-xl border border-white/10 bg-card/60 p-6 backdrop-blur-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                  <span>{job.period}</span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-3.5" /> {job.location}
                    {job.current ? (
                      <span className="ml-2 rounded-full bg-emerald-400/15 px-2 py-0.5 text-emerald-300">
                        Current
                      </span>
                    ) : null}
                  </span>
                </div>
                <h3 className="pt-4 text-2xl font-semibold tracking-tight">{job.company}</h3>
                <p className="pt-1 text-sm text-primary">{job.role}</p>
                <p className="pt-3 text-muted-foreground">{job.summary}</p>
                <div className="grid gap-6 pt-6 md:grid-cols-3">
                  {job.tracks.map((track) => (
                    <div key={track.title} className="space-y-2">
                      <p className="font-mono text-[11px] tracking-[0.18em] text-foreground uppercase">
                        {track.title}
                      </p>
                      <ul className="space-y-1.5 text-sm text-muted-foreground">
                        {track.points.map((point) => (
                          <li key={point} className="flex gap-2">
                            <span className="text-primary">›</span>
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function Extras() {
  const { education, interests, profile, strengths } = usePortfolioContent();
  return (
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-20 sm:px-8 lg:grid-cols-3">
      <Reveal className="rounded-xl border border-white/10 bg-card/60 p-6">
        <GraduationCap className="size-6 text-primary" />
        <p className="pt-5 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          Education · {education.period}
        </p>
        <h3 className="pt-2 text-xl font-semibold">{education.degree}</h3>
        <p className="text-muted-foreground">
          {education.school} · {education.location}
        </p>
        <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-sm text-muted-foreground">
          <Languages className="size-4 text-primary" />
          {profile.languages.join(" · ")}
        </div>
      </Reveal>
      <Reveal delay={0.08} className="rounded-xl border border-white/10 bg-card/60 p-6">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          Strengths
        </p>
        <ul className="space-y-2.5 pt-4 text-sm">
          {strengths.map((item) => (
            <li key={item} className="flex gap-2 text-foreground/85">
              <span className="text-primary">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal delay={0.16} className="rounded-xl border border-white/10 bg-card/60 p-6">
        <p className="font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
          Currently exploring
        </p>
        <div className="flex flex-wrap gap-2 pt-4">
          {interests.map((item) => (
            <span
              key={item}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-foreground/80"
            >
              {item}
            </span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

function AboutPage() {
  return (
    <>
      <Intro />
      <Timeline />
      <Extras />
      <CtaBand />
    </>
  );
}
