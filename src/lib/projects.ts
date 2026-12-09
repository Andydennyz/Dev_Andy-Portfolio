import type { Project } from "./project-types.ts";

const GH = "https://github.com/Andydennyz";
// Resized, modern-format CDN delivery. Projects without real screenshots use placeholder visuals.
const CDN = "https://hercules-cdn.com/cdn-cgi/image/w=1600,quality=82,fit=scale-down,format=auto/";

/**
 * The project registry. Adding an entry here makes it appear on the home page
 * (when featured), the projects grid, the filters and its own detail page.
 */
export const projects: Project[] = [
  {
    slug: "mediadock",
    codename: "mediadock",
    images: [
      { src: `${CDN}file_ZlqrPBKE2O8jqcA2MUE1bd55`, alt: "MediaDock overview dashboard", caption: "Overview: download stats, activity chart and live queue" },
    ],
    name: "Astrid Downloader / MediaDock",
    tagline: "A personal media management and downloading ecosystem.",
    description:
      "An independent full-stack platform for managing and downloading media. A React + TypeScript frontend talks to Python FastAPI services, with database storage and FFmpeg-powered media processing behind it.",
    category: "software",
    status: "live",
    featured: true,
    year: 2026,
    technologies: [
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "Supabase",
      "PostgreSQL",
      "FFmpeg",
    ],
    highlights: [
      "Built a modern frontend application in React and TypeScript",
      "Developed backend services with Python and FastAPI",
      "Integrated backend services and database functionality",
      "Worked with media processing using FFmpeg",
      "Explored cloud deployment and backend hosting infrastructure",
    ],
    links: [
      { label: "Live site", url: "https://media-dock.astrid-downloader.workers.dev/", type: "live" },
    ],
  },
  {
    slug: "e-commerce-luxe",
    codename: "luxe-store",
    images: [
      { src: `${CDN}file_TG90QjYsYtgkdz04CkM8lGhR`, alt: "PD Stores storefront hero: Wear the Future", caption: "Storefront hero with the 2026 collection" },
    ],
    name: "E-Commerce Luxe",
    tagline: "A production-grade e-commerce platform with local payments.",
    description:
      "A modern full-stack shopping experience: responsive storefront, cart, OpenID Connect authentication, M-PESA and Paystack payment workflows, containerised with Docker and served by Nginx, deployed on Cloudflare Pages.",
    category: "web-development",
    status: "live",
    featured: true,
    year: 2025,
    technologies: [
      "React 19",
      "TypeScript",
      "Vite",
      "Convex",
      "Docker",
      "Nginx",
      "M-PESA",
      "Paystack",
      "Cloudflare",
    ],
    highlights: [
      "Developed a responsive e-commerce storefront",
      "Implemented shopping cart functionality",
      "Integrated backend services with Convex",
      "Authentication with OpenID Connect",
      "Integrated M-PESA and Paystack payment workflows",
      "Docker-based deployment, Nginx serving, Cloudflare Pages hosting",
    ],
    links: [
      { label: "Live site", url: "https://e-commerce-luxe.pages.dev/", type: "live" },
      { label: "GitHub Repository", url: `${GH}/E_commerce_Luxe`, type: "github" },
    ],
  },
  {
    slug: "ynomtech-billing",
    codename: "ynom-billing",
    images: [
      { src: `${CDN}file_oEts9qU7Zt9PuuJS4C4Cg33e`, alt: "YnomTech billing dashboard", caption: "Subscriber and billing overview" },
    ],
    name: "YnomTech Billing System",
    tagline: "Network billing and subscriber management.",
    description:
      "A billing management solution for network service operations, built at the intersection of my networking and software work — the interface ISPs use to manage subscribers and billing.",
    category: "software",
    status: "in-development",
    featured: true,
    year: 2026,
    technologies: ["React", "TypeScript", "JavaScript", "Vite"],
    highlights: [
      "Developed the billing system's application interface",
      "Built functionality supporting network billing operations",
      "Designed application architecture and component organisation",
      "Explored integrating software with network service management",
    ],
    links: [
      {
        label: "GitHub Repository",
        url: `${GH}/YnomTech_Billing_system`,
        type: "github",
      },
    ],
  },
  {
    slug: "network-billing-infrastructure",
    codename: "wg-infra",
    images: [
      { src: `${CDN}file_egl8rX6WoxMkIdvCYPBo1tao`, alt: "WireGuard server infrastructure", caption: "Encrypted WireGuard tunnels between nodes" },
      { src: `${CDN}file_mzYID2t5cNVHxhnhu1BBLaIN`, alt: "Server heartbeat monitoring console", caption: "Heartbeat reporting and monitoring" },
    ],
    name: "Network Billing & WireGuard Infrastructure",
    tagline: "VPN, Linux servers and billing automation, wired together.",
    description:
      "A practical infrastructure project combining WireGuard VPN management, Ubuntu server administration and billing system integration — with Bash automation, server heartbeat reporting and FreeRADIUS.",
    category: "infrastructure",
    status: "live",
    featured: true,
    year: 2025,
    technologies: ["Ubuntu", "WireGuard", "FreeRADIUS", "Bash", "SSH", "REST APIs"],
    highlights: [
      "Configured WireGuard VPN infrastructure",
      "Administered Ubuntu servers",
      "Wrote Bash automation scripts",
      "Integrated server monitoring and heartbeat reporting",
      "Connected infrastructure to backend APIs and FreeRADIUS",
    ],
    links: [],
  },
  {
    slug: "afro-eats",
    codename: "afro-eats",
    images: [
      { src: `${CDN}file_IJQjZnXFtppf8kExRIhsdWew`, alt: "Afro Eats menu", caption: "Menu browsing on tablet" },
    ],
    name: "Afro Eats",
    tagline: "A digital food platform celebrating African cuisine.",
    description:
      "A React-based food ordering platform with reusable UI components, Convex backend integration, authentication and data management, built with a modern frontend stack.",
    category: "web-development",
    status: "in-development",
    featured: false,
    year: 2026,
    technologies: [
      "React 19",
      "TypeScript",
      "Vite",
      "Convex",
      "TanStack Query",
      "Tailwind CSS",
      "Radix UI",
    ],
    highlights: [
      "Developed a modern React-based application",
      "Implemented reusable frontend components",
      "Backend integration with Convex",
      "Explored authentication and application data management",
    ],
    links: [{ label: "GitHub Repository", url: `${GH}/Afro_Eats`, type: "github" }],
  },
  {
    slug: "iptv-platform",
    codename: "iptv",
    images: [
      { src: `${CDN}file_tvXhNEh1uiv4pWSReffTbXHk`, alt: "IPTV channel grid on a smart TV", caption: "Channel grid on the big screen" },
      { src: `${CDN}file_jEEayN4PI5g4k0zsSpmsHBIc`, alt: "IPTV playlist guide", caption: "M3U playlist guide" },
    ],
    name: "IPTV Platform",
    tagline: "Browser-based television, organised.",
    description:
      "A web-based IPTV platform for accessing and organising TV channels, exploring M3U playlist integration, media playback and a future path to Smart TV applications.",
    category: "software",
    status: "in-development",
    featured: false,
    year: 2026,
    technologies: ["React", "TypeScript", "JavaScript", "Vite"],
    highlights: [
      "Frontend architecture with React and TypeScript",
      "M3U playlist integration and media playback",
      "Designed around browser-based television access",
      "Explored cross-device and Smart TV compatibility",
    ],
    links: [
      { label: "GitHub Repository", url: `${GH}/iptv_platform`, type: "github" },
    ],
  },
  {
    slug: "ynomtech-welcome",
    codename: "ynom-web",
    images: [
      { src: `${CDN}file_ieJZ6mK6xV2YPqD6pNgjyeBg`, alt: "YnomTech welcome page", caption: "Landing page hero and pricing" },
    ],
    name: "YnomTech Billing Welcome Page",
    tagline: "The public face of the YnomTech billing platform.",
    description:
      "A responsive web interface presenting the YnomTech billing platform — reusable React components with a focus on presentation and accessibility.",
    category: "web-development",
    status: "in-development",
    featured: false,
    year: 2026,
    technologies: ["React", "TypeScript", "Vite", "CSS"],
    highlights: [
      "Developed a modern web interface",
      "Built with reusable React components",
      "Applied responsive design techniques",
      "Focused on presentation and accessibility",
    ],
    links: [],
  },
  {
    slug: "termux-apache-hosting",
    codename: "homelab",
    images: [
      { src: `${CDN}file_x8Oj6TrWr0GkVxix4hp5O0ds`, alt: "Termux web server on Android", caption: "Apache served from an Android phone" },
      { src: `${CDN}file_egl8rX6WoxMkIdvCYPBo1tao`, alt: "VPS server rack", caption: "Nginx and backend servers on VPS" },
    ],
    name: "Apache Hosting on Termux & VPS",
    tagline: "Web servers from an Android phone to Oracle Cloud.",
    description:
      "Home-lab and cloud server work: Apache hosted from an Android Linux environment via Termux, Nginx sites on a VPS, backend servers on Oracle VPS and Cloudflare Tunnels.",
    category: "infrastructure",
    status: "live",
    featured: false,
    year: 2025,
    technologies: ["Termux", "Linux", "Apache", "Nginx", "Ubuntu Server", "Cloudflared"],
    highlights: [
      "Configured Apache in Linux home labs",
      "Hosted a website from an Android-based Linux environment",
      "Hosted sites on a VPS with Nginx",
      "Ran backend servers on Oracle VPS",
      "Configured Cloudflare Tunnels",
    ],
    links: [],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
