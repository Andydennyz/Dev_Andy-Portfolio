import { Link } from "@tanstack/react-router";
import { Code2, Network, Server, ShieldCheck, Workflow } from "lucide-react";
import Reveal from "@/components/site/reveal.tsx";
import SectionHeading, { Accent } from "@/components/site/section-heading.tsx";

const DISCIPLINES = [
  {
    icon: Code2,
    title: "Software Development",
    text: "React, TypeScript, Python and FastAPI apps — billing systems, storefronts and media platforms.",
  },
  {
    icon: Server,
    title: "Systems Administration",
    text: "Ubuntu servers, Apache and Nginx, SSH, Bash automation, VPS and Cloudflare Tunnels.",
  },
  {
    icon: Network,
    title: "Network Engineering",
    text: "Wi-Fi deployment, WireGuard VPNs, FreeRADIUS and keeping ISP links healthy in the field.",
  },
  {
    icon: ShieldCheck,
    title: "Cybersecurity",
    text: "Ethical hacking fundamentals, Kali tooling and security testing in controlled labs.",
  },
  {
    icon: Workflow,
    title: "Automation",
    text: "Scripts, API integrations and MQL5 trading automation that remove repetitive work.",
  },
] as const;

export default function Disciplines() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          eyebrow="What I do"
          title={
            <>
              Five disciplines, <Accent>one stack.</Accent>
            </>
          }
          description="I work across every layer — from crimping cables and configuring radios to shipping the software that bills for it."
        />
        <Link
          to="/skills"
          className="cursor-pointer font-mono text-xs tracking-[0.2em] text-primary uppercase hover:text-foreground"
        >
          Full skill map →
        </Link>
      </Reveal>

      <div className="grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 pt-0 sm:grid-cols-2 lg:grid-cols-5 mt-12">
        {DISCIPLINES.map((item, i) => (
          <Reveal
            key={item.title}
            delay={i * 0.07}
            className="group relative flex flex-col gap-5 bg-background p-6 transition-colors hover:bg-card"
          >
            <span className="font-mono text-[11px] text-muted-foreground">
              0{i + 1}
            </span>
            <item.icon className="size-7 text-primary transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6" />
            <div className="space-y-2">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
