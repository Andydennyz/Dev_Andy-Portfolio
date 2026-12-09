import type { RoutePath } from "@/router.tsx";

type Site = {
  name: string;
  tagline: string;
  nav: Array<{ label: string; to: RoutePath }>;
};

export const site: Site = {
  name: "Dennis Njoroge — Software, Systems & Networks",
  tagline:
    "Multidisciplinary IT professional from Kenya: software developer, systems administrator, network engineer and cybersecurity enthusiast.",
  nav: [
    { label: "About", to: "/about" },
    { label: "Skills", to: "/skills" },
    { label: "Projects", to: "/projects" },
    { label: "Contact", to: "/contact" },
  ],
};
