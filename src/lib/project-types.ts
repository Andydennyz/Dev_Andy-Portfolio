export type ProjectCategory =
  | "software"
  | "web-development"
  | "infrastructure"
  | "research";

export type ProjectStatus = "live" | "in-development" | "archived";
export type ProjectVisibility = "public" | "unlisted" | "draft";

export type ProjectLink = {
  label: string;
  url: string;
  type: "github" | "live" | "docs";
};

export type AndroidRelease = {
  versionCode: number;
  versionName: string;
  releaseNotes: string;
};

export type ProjectImage = {
  src: string;
  alt: string;
  caption: string;
};

export type Project = {
  slug: string;
  socialImage?: string;
  visibility?: ProjectVisibility;
  name: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  year: number;
  technologies: string[];
  highlights: string[];
  /** Short code-ish label shown in the card's "terminal" header. */
  codename: string;
  /** Gallery images. The first one is the card thumbnail. */
  images: ProjectImage[];
  links: ProjectLink[];
  androidRelease?: AndroidRelease;
};

export function isPublicProject(project: Pick<Project, "visibility">): boolean {
  return project.visibility === undefined || project.visibility === "public";
}

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  software: "Software",
  "web-development": "Web Development",
  infrastructure: "Infrastructure",
  research: "Research",
};

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  "in-development": "In Development",
  archived: "Archived",
};
