import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, FileDown, Mail, MapPin, Phone } from "lucide-react";
import { GithubLogo, WhatsappLogo } from "@phosphor-icons/react";
import Reveal from "@/components/site/reveal.tsx";
import { Accent, Eyebrow } from "@/components/site/section-heading.tsx";
import TerminalWindow from "@/components/site/terminal-window.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import ContactForm from "./-components/contact-form.tsx";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Dennis Njoroge" },
      {
        name: "description",
        content:
          "Get in touch with Dennis Njoroge for software, systems administration, networking or cybersecurity work.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { profile } = usePortfolioContent();
  const channels = [
    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}`, external: false },
    { icon: Phone, label: "Phone", value: profile.phone, href: `tel:${profile.phone}`, external: false },
    { icon: WhatsappLogo, label: "WhatsApp", value: "Chat on WhatsApp", href: profile.whatsapp, external: true },
    { icon: GithubLogo, label: "GitHub", value: "@Andydennyz", href: profile.github, external: true },
    { icon: FileDown, label: "Curriculum vitae", value: "Download PDF", href: profile.cvUrl, external: true },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16 pb-24 sm:px-8">
      <div className="max-w-3xl space-y-6">
        <Eyebrow>Contact / ssh dennis@portfolio</Eyebrow>
        <h1 className="text-5xl leading-[1] font-semibold tracking-tight text-balance sm:text-7xl">
          Let's build <Accent>something.</Accent>
        </h1>
        <p className="text-lg text-muted-foreground">
          Hiring, a freelance project or a stubborn network problem — send a
          message and I'll reply quickly.
        </p>
      </div>

      <div className="grid gap-8 pt-14 lg:grid-cols-[1.4fr_1fr]">
        <Reveal visible>
          <TerminalWindow title="~/contact/new-message" live bodyClassName="font-sans p-6 sm:p-8">
            <ContactForm />
          </TerminalWindow>
        </Reveal>

        <Reveal visible delay={0.1} className="space-y-3">
          {channels.map((channel) => (
            <a
              key={channel.label}
              href={channel.href}
              {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex cursor-pointer items-center gap-4 rounded-xl border border-white/10 bg-card/60 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
                <channel.icon size={18} className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  {channel.label}
                </span>
                <span className="block truncate text-sm">{channel.value}</span>
              </span>
              <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
            </a>
          ))}
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/10 p-4 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary" />
            Based in Kenya · open to remote worldwide
          </div>
        </Reveal>
      </div>
    </section>
  );
}
