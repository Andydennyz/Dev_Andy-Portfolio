export type Experience = {
  company: string;
  role: string;
  period: string;
  location: string;
  current: boolean;
  summary: string;
  tracks: Array<{ title: string; points: string[] }>;
};

export const experience: Experience[] = [
  {
    company: "Ylink Network Limited",
    role: "Systems Administrator · System Developer · Network Engineer · Wi-Fi Technician",
    period: "11/2024 — Present",
    location: "Laikipia, KE",
    current: true,
    summary:
      "A multi-hat role across network infrastructure, system administration, software development and wireless deployment.",
    tracks: [
      {
        title: "Systems Administration",
        points: [
          "Administer and maintain computer systems and IT infrastructure",
          "Configure and manage Linux servers and system services",
          "Troubleshoot hardware, software and network issues",
        ],
      },
      {
        title: "System Development",
        points: [
          "Develop and maintain billing management systems",
          "Build software that supports network operations",
          "Backend logic and database integration",
        ],
      },
      {
        title: "Network Engineering & Wi-Fi",
        points: [
          "Install, configure and maintain network infrastructure",
          "Deploy and support Wi-Fi connectivity",
          "Diagnose wireless performance and connectivity issues",
        ],
      },
    ],
  },
  {
    company: "Allinet",
    role: "Networks Technician",
    period: "02/2024 — 05/2026",
    location: "Laikipia, KE",
    current: false,
    summary:
      "Practical network installation and maintenance, keeping internet connectivity reliable.",
    tracks: [
      {
        title: "Field Operations",
        points: [
          "Internet installation and deployment",
          "Configuring network equipment and connectivity",
          "Troubleshooting and ongoing network maintenance",
        ],
      },
    ],
  },
];

export const education = {
  degree: "Bachelor of Education Science",
  school: "University of Eldoret",
  period: "09/2022 — 11/2026",
  location: "Eldoret, KE",
};
