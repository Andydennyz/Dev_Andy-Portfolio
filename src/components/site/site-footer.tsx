import { Link } from "@tanstack/react-router";
import { GithubLogo, WhatsappLogo } from "@phosphor-icons/react";
import { Mail } from "lucide-react";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import { site } from "@/lib/site.ts";

export default function SiteFooter() {
  const { profile } = usePortfolioContent();
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="text-3xl font-semibold tracking-tight">
            From cable to{" "}
            <em className="font-serif font-normal text-primary italic">code.</em>
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Software, systems and networks — designed, deployed and kept running
            by one person who enjoys every layer.
          </p>
        </div>
        <div className="space-y-3">
          <p className="font-mono text-[11px] tracking-[0.25em] text-muted-foreground">
            INDEX
          </p>
          <ul className="space-y-2 text-sm">
            {site.nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="cursor-pointer text-foreground/80 transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <p className="font-mono text-[11px] tracking-[0.25em] text-muted-foreground">
            CHANNELS
          </p>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`mailto:${profile.email}`} className="flex cursor-pointer items-center gap-2 text-foreground/80 hover:text-primary">
                <Mail className="size-4" /> {profile.email}
              </a>
            </li>
            <li>
              <a href={profile.whatsapp} target="_blank" rel="noopener noreferrer" className="flex cursor-pointer items-center gap-2 text-foreground/80 hover:text-primary">
                <WhatsappLogo size={16} /> WhatsApp
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="flex cursor-pointer items-center gap-2 text-foreground/80 hover:text-primary">
                <GithubLogo size={16} /> github.com/Andydennyz
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 font-mono text-[11px] tracking-widest text-muted-foreground sm:flex-row sm:px-8">
          <span>© {year} DENNIS NJOROGE</span>
          <span className="flex gap-4">
            <span>BUILT IN KENYA · ALL SYSTEMS NOMINAL</span>
            <Link to="/inbox" className="cursor-pointer transition-colors hover:text-primary">
              INBOX
            </Link>
            <Link to="/manage" className="cursor-pointer transition-colors hover:text-primary">
              MANAGE
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
