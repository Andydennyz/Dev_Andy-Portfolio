import type { RoutePath } from "@/router.tsx";

type Site = {
  name: string;
  tagline: string;
  url: string;
  nav: Array<{ label: string; to: RoutePath }>;
};

export const site: Site = {
  name: "Dennis Njoroge — Software, Systems & Networks",
  tagline:
    "Multidisciplinary IT professional from Kenya: software developer, systems administrator, network engineer and cybersecurity enthusiast.",
  url: "https://dev-andy-portfolio.astrid-downloader.workers.dev",
  nav: [
    { label: "About", to: "/about" },
    { label: "Skills", to: "/skills" },
    { label: "Projects", to: "/projects" },
    { label: "Writing", to: "/writing" },
    { label: "Contact", to: "/contact" },
  ],
};
