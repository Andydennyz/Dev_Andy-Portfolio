import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api.js";
import { education as defaultEducation, experience as defaultExperience } from "@/lib/experience.ts";
import type { Experience } from "@/lib/experience.ts";
import { projects as defaultProjects } from "@/lib/projects.ts";
import { profile as defaultProfile, stats as defaultStats } from "@/lib/profile.ts";
import type { Project } from "@/lib/project-types.ts";
import {
  heroSignals as defaultHeroSignals,
  interests as defaultInterests,
  skillDomains as defaultSkillDomains,
  strengths as defaultStrengths,
} from "@/lib/skills.ts";
import type { SkillDomain } from "@/lib/skills.ts";

type PortfolioProfile = {
  firstName: string;
  lastName: string;
  handle: string;
  roles: string[];
  location: string;
  base: string;
  since: number;
  email: string;
  phone: string;
  whatsapp: string;
  github: string;
  photoUrl: string;
  cvUrl: string;
  languages: string[];
  summary: string;
  objective: string;
};

type PortfolioStat = { value: string; label: string };
type Education = typeof defaultEducation;
type Signal = { name: string; level: number };

export function usePortfolioContent() {
  const content = useQuery(api.content.getPublicContent, {});
  const projects =
    content?.projects.map((project) => ({
      ...project,
      images: project.images.map((image) => ({
        src: image.type === "storage" ? image.url ?? "" : image.url,
        alt: image.alt,
        caption: image.caption,
      })),
    })) ?? defaultProjects;

  return {
    isLoaded: content !== undefined,
    hasManagedContent: content !== undefined && content !== null,
    profile: (content?.settings?.profile ?? defaultProfile) as PortfolioProfile,
    stats: (content?.settings?.stats ?? defaultStats) as PortfolioStat[],
    education: (content?.settings?.education ?? defaultEducation) as Education,
    heroSignals: (content?.settings?.heroSignals ?? defaultHeroSignals) as Signal[],
    interests: (content?.settings?.interests ?? defaultInterests) as string[],
    strengths: (content?.settings?.strengths ?? defaultStrengths) as string[],
    projects: projects as Project[],
    experience: (content?.experience ?? defaultExperience) as Experience[],
    skillDomains: (content?.skillDomains ?? defaultSkillDomains) as SkillDomain[],
  };
}
