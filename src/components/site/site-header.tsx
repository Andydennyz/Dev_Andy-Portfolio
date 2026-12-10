import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { GithubLogo } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button.tsx";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet.tsx";
import { usePortfolioContent } from "@/hooks/use-portfolio-content.ts";
import { site } from "@/lib/site.ts";

function BrandMark({ photoUrl, name }: { photoUrl: string; name: string }) {
  return (
    <Link to="/" className="group flex cursor-pointer items-center gap-3">
      <span className="relative block size-9 overflow-hidden rounded-lg border border-primary/40 bg-card shadow-[0_0_24px_-4px_oklch(0.63_0.2_282/0.8)] transition-transform group-hover:rotate-6">
        <img
          src={photoUrl}
          alt={name}
          width={36}
          height={36}
          className="size-full object-cover object-[50%_30%] grayscale"
        />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold">{name}</span>
        <span className="block font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
          PORTFOLIO
        </span>
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const { profile } = usePortfolioContent();
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <BrandMark
          photoUrl={profile.photoUrl}
          name={`${profile.firstName} ${profile.lastName}`}
        />

        <nav className="hidden items-center gap-8 md:flex">
          {site.nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground data-[status=active]:after:absolute data-[status=active]:after:-bottom-1.5 data-[status=active]:after:left-0 data-[status=active]:after:h-px data-[status=active]:after:w-full data-[status=active]:after:bg-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] tracking-widest text-muted-foreground lg:flex">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            KE · EAT
          </span>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            className="hidden size-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground sm:grid"
          >
            <GithubLogo size={18} />
          </a>
          <Button
            render={<Link to="/contact" />}
            nativeButton={false}
            className="hidden bg-white text-black hover:bg-white/85 sm:inline-flex"
            size="sm"
          >
            Start a conversation
            <ArrowUpRight />
          </Button>

          <Sheet>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="font-mono text-xs tracking-[0.2em]">
                  NAVIGATE
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {[{ label: "Home", to: "/" as const }, ...site.nav].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="cursor-pointer rounded-md px-3 py-3 text-lg transition-colors hover:bg-white/5 data-[status=active]:text-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
