export type SkillDomain = {
  id: string;
  title: string;
  /** Path shown in the terminal header, e.g. ~/skills/dev */
  path: string;
  blurb: string;
  /** Self-assessed proficiency signal, 0–100. */
  signals: Array<{ name: string; level: number }>;
  tools: string[];
};

export const skillDomains: SkillDomain[] = [
  {
    id: "software",
    title: "Software Development",
    path: "~/skills/dev",
    blurb:
      "Frontend and backend apps, from responsive interfaces to APIs and databases.",
    signals: [
      { name: "react", level: 90 },
      { name: "typescript", level: 88 },
      { name: "javascript", level: 90 },
      { name: "python", level: 80 },
      { name: "fastapi", level: 75 },
    ],
    tools: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "TypeScript",
      "React.js",
      "Python",
      "FastAPI",
      "PHP",
      "REST APIs",
      "Database integration",
      "Git & GitHub",
      "Responsive web",
    ],
  },
  {
    id: "sysadmin",
    title: "Systems Administration & Linux",
    path: "~/skills/linux",
    blurb:
      "Keeping servers, services and configs healthy — locally, on VPS and in the cloud.",
    signals: [
      { name: "ubuntu-server", level: 90 },
      { name: "bash", level: 85 },
      { name: "ssh", level: 92 },
      { name: "apache/nginx", level: 82 },
    ],
    tools: [
      "Ubuntu Server",
      "Kali Linux",
      "Termux",
      "Bash scripting",
      "SSH",
      "Apache",
      "Nginx",
      "Service management",
      "Server deployment",
      "Linux networking",
    ],
  },
  {
    id: "networking",
    title: "Networking & Infrastructure",
    path: "~/skills/net",
    blurb:
      "Designing, deploying and troubleshooting the links that keep people online.",
    signals: [
      { name: "wifi-deploy", level: 92 },
      { name: "wireguard", level: 88 },
      { name: "freeradius", level: 78 },
      { name: "troubleshoot", level: 94 },
    ],
    tools: [
      "Network installation",
      "Wi-Fi infrastructure",
      "Wireless networking",
      "WireGuard VPN",
      "FreeRADIUS",
      "Network monitoring",
      "Client-server architecture",
      "Network security",
    ],
  },
  {
    id: "security",
    title: "Cybersecurity",
    path: "~/skills/sec",
    blurb:
      "Ethical hacking fundamentals and security testing in controlled environments.",
    signals: [
      { name: "kali-tools", level: 72 },
      { name: "net-security", level: 76 },
      { name: "research", level: 80 },
    ],
    tools: [
      "Ethical hacking",
      "Linux security tools",
      "Network security concepts",
      "Security research",
      "Controlled testing",
    ],
  },
  {
    id: "automation",
    title: "Programming & Automation",
    path: "~/skills/auto",
    blurb:
      "Scripts and bots that remove repetitive work — including algorithmic trading.",
    signals: [
      { name: "mql5", level: 74 },
      { name: "api-integration", level: 85 },
      { name: "automation", level: 82 },
    ],
    tools: [
      "MQL5",
      "Trading automation",
      "Python",
      "Bash",
      "API integration",
      "Software troubleshooting",
    ],
  },
];

/** Signals shown in the hero terminal. */
export const heroSignals = [
  { name: "react", level: 90 },
  { name: "typescript", level: 88 },
  { name: "python", level: 80 },
  { name: "linux", level: 90 },
  { name: "wireguard", level: 88 },
  { name: "networking", level: 94 },
  { name: "security", level: 76 },
] as const;

export const interests = [
  "Artificial Intelligence & ML",
  "Neural Networks",
  "Cloud Computing",
  "Ethical Hacking",
  "Advanced Networking",
  "Algorithmic Trading",
  "Open Source",
];

export const strengths = [
  "Technical troubleshooting and problem-solving",
  "Hands-on network infrastructure experience",
  "Comfortable across software and hardware",
  "Independent research and continuous learning",
  "Analytical thinking and attention to detail",
  "Technical documentation and writing",
];
