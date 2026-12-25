import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  action,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type ActionCtx,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { isOwnerIdentity } from "./shared/owner";

const MEDIADOCK_PROJECT_SLUG = "mediadock";
const MEDIADOCK_RELEASES_API =
  "https://api.github.com/repos/Andydennyz/Astrid_Downloader/releases/latest";
const MAX_GITHUB_APK_BYTES = 50 * 1024 * 1024;
const APK_CONTENT_TYPE = "application/vnd.android.package-archive";

const profileValidator = v.object({
  firstName: v.string(),
  lastName: v.string(),
  handle: v.string(),
  roles: v.array(v.string()),
  location: v.string(),
  base: v.string(),
  since: v.number(),
  email: v.string(),
  phone: v.string(),
  whatsapp: v.string(),
  github: v.string(),
  photoUrl: v.string(),
  cvUrl: v.string(),
  languages: v.array(v.string()),
  summary: v.string(),
  objective: v.string(),
});

const settingsValidator = v.object({
  profile: profileValidator,
  stats: v.array(v.object({ value: v.string(), label: v.string() })),
  education: v.object({
    degree: v.string(),
    school: v.string(),
    period: v.string(),
    location: v.string(),
  }),
  heroSignals: v.array(v.object({ name: v.string(), level: v.number() })),
  interests: v.array(v.string()),
  strengths: v.array(v.string()),
});

const experienceValidator = v.object({
  company: v.string(),
  role: v.string(),
  period: v.string(),
  location: v.string(),
  current: v.boolean(),
  summary: v.string(),
  tracks: v.array(v.object({
    title: v.string(),
    points: v.array(v.string()),
  })),
});

const skillDomainValidator = v.object({
  id: v.string(),
  title: v.string(),
  path: v.string(),
  blurb: v.string(),
  signals: v.array(v.object({ name: v.string(), level: v.number() })),
  tools: v.array(v.string()),
});

const urlImageValidator = v.object({
  type: v.literal("url"),
  url: v.string(),
  alt: v.string(),
  caption: v.string(),
});
const storageImageValidator = v.object({
  type: v.literal("storage"),
  storageId: v.id("_storage"),
  alt: v.string(),
  caption: v.string(),
});
const projectImageValidator = v.union(urlImageValidator, storageImageValidator);
const projectVisibilityValidator = v.union(
  v.literal("public"),
  v.literal("unlisted"),
  v.literal("draft"),
);
const androidReleaseValidator = v.object({
  storageId: v.id("_storage"),
  versionCode: v.number(),
  versionName: v.string(),
  releaseNotes: v.string(),
});
const publicAndroidReleaseValidator = v.object({
  versionCode: v.number(),
  versionName: v.string(),
  releaseNotes: v.string(),
});
const importedReleaseValidator = v.object({
  tagName: v.string(),
  versionName: v.string(),
  versionCode: v.number(),
  releaseNotes: v.string(),
  releaseUrl: v.string(),
});

const projectFieldsValidator = v.object({
  slug: v.string(),
  socialImage: v.optional(v.string()),
  visibility: v.optional(projectVisibilityValidator),
  name: v.string(),
  tagline: v.string(),
  description: v.string(),
  category: v.union(
    v.literal("software"),
    v.literal("web-development"),
    v.literal("infrastructure"),
    v.literal("research"),
  ),
  status: v.union(
    v.literal("live"),
    v.literal("in-development"),
    v.literal("archived"),
  ),
  featured: v.boolean(),
  year: v.number(),
  technologies: v.array(v.string()),
  highlights: v.array(v.string()),
  codename: v.string(),
  images: v.array(projectImageValidator),
  links: v.array(v.object({
    label: v.string(),
    url: v.string(),
    type: v.union(v.literal("github"), v.literal("live"), v.literal("docs")),
  })),
});
const projectInputValidator = projectFieldsValidator.extend({
  order: v.optional(v.number()),
});
const storedProjectValidator = projectFieldsValidator.extend({
  socialImage: v.string(),
  visibility: projectVisibilityValidator,
  androidRelease: v.optional(androidReleaseValidator),
  order: v.number(),
});
const publicImageValidator = v.union(
  urlImageValidator,
  v.object({
    type: v.literal("storage"),
    storageId: v.id("_storage"),
    alt: v.string(),
    caption: v.string(),
    url: v.union(v.string(), v.null()),
  }),
);
const managerImageValidator = v.union(
  urlImageValidator,
  v.object({
    type: v.literal("storage"),
    storageId: v.id("_storage"),
    alt: v.string(),
    caption: v.string(),
    previewUrl: v.union(v.string(), v.null()),
  }),
);
const publicProjectValidator = projectFieldsValidator.extend({
  socialImage: v.string(),
  visibility: projectVisibilityValidator,
  order: v.number(),
  images: v.array(publicImageValidator),
  androidRelease: v.optional(publicAndroidReleaseValidator),
});
const managerProjectValidator = storedProjectValidator.extend({
  _id: v.id("projects"),
  images: v.array(managerImageValidator),
});
const contentValidator = v.object({
  settings: settingsValidator,
  projects: v.array(publicProjectValidator),
  experience: v.array(experienceValidator),
  skillDomains: v.array(skillDomainValidator),
});
const managerContentValidator = v.object({
  settings: settingsValidator,
  projects: v.array(managerProjectValidator),
  experience: v.array(experienceValidator),
  skillDomains: v.array(skillDomainValidator),
});

const MAX_PROJECTS = 100;
const MAX_EXPERIENCE = 100;
const MAX_SKILL_DOMAINS = 100;

type AuthCtx = Pick<QueryCtx | MutationCtx | ActionCtx, "auth">;
type AndroidRelease = NonNullable<Doc<"projects">["androidRelease"]>;

async function requireOwner(ctx: AuthCtx): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError({ code: "UNAUTHENTICATED", message: "Please sign in." });
  }
  if (!isOwnerIdentity(identity)) {
    throw new ConvexError({ code: "FORBIDDEN", message: "This content is private." });
  }
}

function assertBounded<T>(values: T[], max: number, label: string): void {
  if (values.length > max) {
    throw new ConvexError({ code: "BAD_REQUEST", message: `Too many ${label}.` });
  }
}

function assertValidProjectSlug(slug: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "Project slugs must use lowercase letters, numbers, and single hyphens.",
    });
  }
}

function assertUniqueProjectSlugs(projects: Array<{ slug: string }>): void {
  const slugs = new Set<string>();
  for (const project of projects) {
    assertValidProjectSlug(project.slug);
    if (slugs.has(project.slug)) {
      throw new ConvexError({ code: "BAD_REQUEST", message: "Project slugs must be unique." });
    }
    slugs.add(project.slug);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseGitHubLatestRelease(value: unknown) {
  if (
    !isRecord(value) ||
    typeof value.tag_name !== "string" ||
    typeof value.html_url !== "string" ||
    typeof value.body !== "string" ||
    !Array.isArray(value.assets)
  ) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "GitHub returned release data in an unsupported format.",
    });
  }

  const versionName = value.tag_name.replace(/^v/i, "");
  if (!/^\d+(?:\.\d+){1,3}(?:[-+][0-9A-Za-z.-]+)?$/.test(versionName)) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The latest GitHub release tag must contain a version like v1.2.3.",
    });
  }

  const versionCodeMatch = value.body.match(
    /\bversion[\s_-]*code\s*[:=#-]?\s*(\d+)\b/i,
  );
  const versionCode = Number(versionCodeMatch?.[1]);
  if (!versionCodeMatch || !Number.isSafeInteger(versionCode) || versionCode < 1) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The latest GitHub release notes must state a positive Android version code.",
    });
  }
  if (value.body.length > 5000) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The latest GitHub release notes exceed the 5,000-character limit.",
    });
  }

  const releaseUrl = new URL(value.html_url);
  if (
    releaseUrl.origin !== "https://github.com" ||
    !releaseUrl.pathname.startsWith("/Andydennyz/Astrid_Downloader/releases/tag/")
  ) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "GitHub returned an unexpected release page URL.",
    });
  }

  const apkAssets: Array<{ name: string; url: string; size: number }> = [];
  for (const asset of value.assets) {
    if (
      !isRecord(asset) ||
      typeof asset.name !== "string" ||
      !asset.name.toLowerCase().endsWith(".apk") ||
      typeof asset.browser_download_url !== "string" ||
      typeof asset.size !== "number" ||
      !Number.isSafeInteger(asset.size)
    ) {
      continue;
    }

    const assetUrl = new URL(asset.browser_download_url);
    if (
      assetUrl.origin === "https://github.com" &&
      assetUrl.pathname.startsWith(
        `/Andydennyz/Astrid_Downloader/releases/download/${encodeURIComponent(value.tag_name)}/`,
      )
    ) {
      apkAssets.push({
        name: asset.name,
        url: asset.browser_download_url,
        size: asset.size,
      });
    }
  }

  if (apkAssets.length !== 1) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The latest GitHub release must contain exactly one APK asset.",
    });
  }

  const apk = apkAssets[0];
  if (!apk || apk.size < 1 || apk.size > MAX_GITHUB_APK_BYTES) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The latest APK must be smaller than 50 MB.",
    });
  }

  return {
    tagName: value.tag_name,
    versionName,
    versionCode,
    releaseNotes: value.body,
    releaseUrl: releaseUrl.toString(),
    apk,
  };
}

async function getCollections(ctx: QueryCtx) {
  const [settingsDoc, projectDocs, experienceDocs, skillDomainDocs] = await Promise.all([
    ctx.db.query("contentSettings").withIndex("by_key", (q) => q.eq("key", "main")).unique(),
    ctx.db.query("projects").withIndex("by_order").take(MAX_PROJECTS),
    ctx.db.query("contentExperience").withIndex("by_order").take(MAX_EXPERIENCE),
    ctx.db.query("contentSkillDomains").withIndex("by_order").take(MAX_SKILL_DOMAINS),
  ]);
  if (!settingsDoc) return null;

  const projects = await Promise.all(projectDocs.map(async (project) => ({
    _id: project._id,
    slug: project.slug,
    socialImage: project.socialImage ?? "",
    visibility: project.visibility ?? "public",
    name: project.name,
    tagline: project.tagline,
    description: project.description,
    category: project.category,
    status: project.status,
    featured: project.featured,
    year: project.year,
    technologies: project.technologies,
    highlights: project.highlights,
    codename: project.codename,
    order: project.order,
    links: project.links,
    androidRelease: project.androidRelease,
    images: await Promise.all(project.images.map(async (image) => image.type === "storage"
      ? { ...image, previewUrl: await ctx.storage.getUrl(image.storageId) }
      : image)),
  })));
  const experience = experienceDocs.map(({ company, role, period, location, current, summary, tracks }) => ({
    company, role, period, location, current, summary, tracks,
  }));
  const skillDomains = skillDomainDocs.map(({ domainId, title, path, blurb, signals, tools }) => ({
    id: domainId, title, path, blurb, signals, tools,
  }));
  return { settings: settingsDoc.settings, projects, experience, skillDomains };
}

/** Public portfolio content. Storage-backed image URLs are resolved per read and never persisted. */
export const getPublicContent = query({
  args: {},
  returns: v.union(v.null(), contentValidator),
  handler: async (ctx) => {
    const data = await getCollections(ctx);
    if (!data) return null;
    return {
      ...data,
      projects: await Promise.all(data.projects
        .filter((project) => project.visibility === "public")
        .map(async ({ _id: _ignoredId, ...project }) => ({
          ...project,
          androidRelease: project.androidRelease
            ? {
              versionCode: project.androidRelease.versionCode,
              versionName: project.androidRelease.versionName,
              releaseNotes: project.androidRelease.releaseNotes,
            }
            : undefined,
          images: await Promise.all(project.images.map(async (image) => image.type === "storage"
            ? {
              type: "storage" as const,
              storageId: image.storageId,
              alt: image.alt,
              caption: image.caption,
              url: image.previewUrl,
            }
            : image)),
        }))),
    };
  },
});

/** A public or unlisted project can be read by its slug; drafts remain private. */
export const getPublicProjectBySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), publicProjectValidator),
  handler: async (ctx, args) => {
    const project = await ctx.db.query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!project || (project.visibility ?? "public") === "draft") return null;

    return {
      slug: project.slug,
      socialImage: project.socialImage ?? "",
      visibility: project.visibility ?? "public",
      images: await Promise.all(project.images.map(async (image) => image.type === "storage"
        ? {
          type: "storage" as const,
          storageId: image.storageId,
          alt: image.alt,
          caption: image.caption,
          url: await ctx.storage.getUrl(image.storageId),
        }
        : image)),
      name: project.name,
      tagline: project.tagline,
      description: project.description,
      category: project.category,
      status: project.status,
      featured: project.featured,
      year: project.year,
      technologies: project.technologies,
      highlights: project.highlights,
      codename: project.codename,
      links: project.links,
      androidRelease: project.androidRelease
        ? {
          versionCode: project.androidRelease.versionCode,
          versionName: project.androidRelease.versionName,
          releaseNotes: project.androidRelease.releaseNotes,
        }
        : undefined,
      order: project.order,
    };
  },
});

/** Public Android release metadata and storage URL for website download endpoints. */
export const getPublicAndroidReleaseBySlug = query({
  args: { slug: v.string() },
  returns: v.union(
    v.null(),
    v.object({
      versionCode: v.number(),
      versionName: v.string(),
      releaseNotes: v.string(),
      storageUrl: v.union(v.string(), v.null()),
    }),
  ),
  handler: async (ctx, args) => {
    const project = await ctx.db.query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    const release = project?.androidRelease;
    if (
      !project ||
      project.category !== "software" ||
      (project.visibility ?? "public") === "draft" ||
      !release
    ) {
      return null;
    }

    return {
      versionCode: release.versionCode,
      versionName: release.versionName,
      releaseNotes: release.releaseNotes,
      storageUrl: await ctx.storage.getUrl(release.storageId),
    };
  },
});

/** Public project slugs for the sitemap; null means content has not been imported yet. */
export const getPublicProjectSlugs = query({
  args: {},
  returns: v.union(v.null(), v.array(v.string())),
  handler: async (ctx) => {
    const settings = await ctx.db.query("contentSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();
    if (!settings) return null;

    const projects = await ctx.db.query("projects")
      .withIndex("by_order")
      .take(MAX_PROJECTS);
    return projects
      .filter((project) => (project.visibility ?? "public") === "public")
      .map((project) => project.slug);
  },
});

/** Owner manager content includes document IDs and temporary image preview URLs. */
export const getManagerContent = query({
  args: {},
  returns: v.union(v.null(), managerContentValidator),
  handler: async (ctx) => {
    await requireOwner(ctx);
    return await getCollections(ctx);
  },
});

export const initialize = mutation({
  args: {
    settings: settingsValidator,
    projects: v.array(projectInputValidator),
    experience: v.array(experienceValidator),
    skillDomains: v.array(skillDomainValidator),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const existing = await ctx.db.query("contentSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();
    if (existing) {
      throw new ConvexError({ code: "CONFLICT", message: "Portfolio content is already initialized." });
    }
    assertBounded(args.projects, MAX_PROJECTS, "projects");
    assertBounded(args.experience, MAX_EXPERIENCE, "experience entries");
    assertBounded(args.skillDomains, MAX_SKILL_DOMAINS, "skill domains");
    assertUniqueProjectSlugs(args.projects);

    await ctx.db.insert("contentSettings", { key: "main", settings: args.settings });
    for (const [order, project] of args.projects.entries()) {
      await ctx.db.insert("projects", {
        ...project,
        socialImage: project.socialImage ?? "",
        visibility: project.visibility ?? "public",
        order: project.order ?? order,
      });
    }
    for (const [order, item] of args.experience.entries()) {
      await ctx.db.insert("contentExperience", { ...item, order });
    }
    const domainIds = new Set<string>();
    for (const [order, domain] of args.skillDomains.entries()) {
      if (domainIds.has(domain.id)) {
        throw new ConvexError({ code: "BAD_REQUEST", message: "Skill domain IDs must be unique." });
      }
      domainIds.add(domain.id);
      const { id, ...fields } = domain;
      await ctx.db.insert("contentSkillDomains", { ...fields, domainId: id, order });
    }
    return null;
  },
});

export const saveSettings = mutation({
  args: { settings: settingsValidator },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const existing = await ctx.db.query("contentSettings")
      .withIndex("by_key", (q) => q.eq("key", "main"))
      .unique();
    if (!existing) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Initialize portfolio content first." });
    }
    await ctx.db.patch("contentSettings", existing._id, { settings: args.settings });
    return null;
  },
});

export const saveProject = mutation({
  args: {
    id: v.optional(v.id("projects")),
    project: projectInputValidator,
  },
  returns: v.id("projects"),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    assertValidProjectSlug(args.project.slug);
    const matchingSlug = await ctx.db.query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.project.slug))
      .unique();
    if (matchingSlug && matchingSlug._id !== args.id) {
      throw new ConvexError({ code: "CONFLICT", message: "A project with this slug already exists." });
    }

    if (args.id) {
      const existing = await ctx.db.get("projects", args.id);
      if (!existing) {
        throw new ConvexError({ code: "NOT_FOUND", message: "Project not found." });
      }
      await ctx.db.patch("projects", args.id, {
        ...args.project,
        socialImage: args.project.socialImage ?? existing.socialImage ?? "",
        visibility: args.project.visibility ?? existing.visibility ?? "public",
        order: args.project.order ?? existing.order,
      });
      return args.id;
    }

    const existingProjects = await ctx.db.query("projects").withIndex("by_order")
      .order("desc").take(MAX_PROJECTS);
    if (existingProjects.length >= MAX_PROJECTS) {
      throw new ConvexError({ code: "BAD_REQUEST", message: "Project limit reached." });
    }
    const order = args.project.order ?? (existingProjects[0]?.order ?? -1) + 1;
    return await ctx.db.insert("projects", {
      ...args.project,
      socialImage: args.project.socialImage ?? "",
      visibility: args.project.visibility ?? "public",
      order,
    });
  },
});

async function saveAndroidRelease(
  ctx: MutationCtx,
  id: Id<"projects">,
  release: AndroidRelease,
  expectedSlug?: string,
): Promise<null> {
  const project = await ctx.db.get("projects", id);
  if (!project) {
    throw new ConvexError({ code: "NOT_FOUND", message: "Project not found." });
  }
  if (
    project.category !== "software" ||
    (project.visibility ?? "public") === "draft" ||
    (expectedSlug !== undefined && project.slug !== expectedSlug)
  ) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "Android releases require the matching public or unlisted software project.",
    });
  }
  if (
    !Number.isSafeInteger(release.versionCode) ||
    release.versionCode <= (project.androidRelease?.versionCode ?? 0)
  ) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The Android versionCode must be a positive integer higher than the published release.",
    });
  }
  if (!release.versionName.trim() || release.versionName.length > 64) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The Android versionName must be 1–64 characters.",
    });
  }
  if (release.releaseNotes.length > 5000) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "Release notes must be 5,000 characters or fewer.",
    });
  }
  const file = await ctx.db.system.get("_storage", release.storageId);
  if (!file) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "The uploaded Android APK could not be found.",
    });
  }
  if (
    file.contentType &&
    file.contentType !== APK_CONTENT_TYPE &&
    file.contentType !== "application/octet-stream"
  ) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "The uploaded file is not an Android APK.",
    });
  }

  await ctx.db.patch("projects", id, { androidRelease: release });
  return null;
}

export const publishAndroidRelease = mutation({
  args: {
    id: v.id("projects"),
    release: androidReleaseValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    return await saveAndroidRelease(ctx, args.id, args.release);
  },
});

export const getAndroidProjectForGitHubSync = internalQuery({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      id: v.id("projects"),
      versionCode: v.union(v.number(), v.null()),
    }),
  ),
  handler: async (ctx) => {
    const project = await ctx.db.query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", MEDIADOCK_PROJECT_SLUG))
      .unique();
    if (
      !project ||
      project.category !== "software" ||
      (project.visibility ?? "public") === "draft"
    ) {
      return null;
    }

    return {
      id: project._id,
      versionCode: project.androidRelease?.versionCode ?? null,
    };
  },
});

export const publishImportedAndroidRelease = internalMutation({
  args: {
    id: v.id("projects"),
    release: androidReleaseValidator,
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    return await saveAndroidRelease(
      ctx,
      args.id,
      args.release,
      MEDIADOCK_PROJECT_SLUG,
    );
  },
});

export const syncLatestAndroidRelease = action({
  args: {},
  returns: importedReleaseValidator,
  handler: async (ctx) => {
    await requireOwner(ctx);

    const target: {
      id: Id<"projects">;
      versionCode: number | null;
    } | null = await ctx.runQuery(
      internal.content.getAndroidProjectForGitHubSync,
      {},
    );
    if (!target) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Create a public or unlisted software project with slug 'mediadock' first.",
      });
    }

    const releaseResponse = await fetch(MEDIADOCK_RELEASES_API, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "Dev-Andy-Portfolio-Release-Sync",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!releaseResponse.ok) {
      const message =
        releaseResponse.status === 403 || releaseResponse.status === 429
          ? "GitHub API rate limit reached. Try again later."
          : `GitHub returned HTTP ${releaseResponse.status} while checking releases.`;
      throw new ConvexError({ code: "BAD_REQUEST", message });
    }

    const releaseData: unknown = await releaseResponse.json();
    const latest = parseGitHubLatestRelease(releaseData);
    if (latest.versionCode <= (target.versionCode ?? 0)) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: `GitHub's latest release (${latest.versionName}, version code ${latest.versionCode}) is not newer than the version already published on the site.`,
      });
    }

    const apkResponse = await fetch(latest.apk.url, {
      headers: { Accept: "application/octet-stream" },
    });
    if (!apkResponse.ok) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: `GitHub returned HTTP ${apkResponse.status} while downloading the APK.`,
      });
    }
    const responseSize = Number(apkResponse.headers.get("content-length"));
    if (Number.isFinite(responseSize) && responseSize > MAX_GITHUB_APK_BYTES) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "The downloaded APK is larger than 50 MB.",
      });
    }

    const apkBytes = await apkResponse.arrayBuffer();
    if (
      apkBytes.byteLength !== latest.apk.size ||
      apkBytes.byteLength > MAX_GITHUB_APK_BYTES
    ) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "The APK download size did not match the GitHub release asset.",
      });
    }
    const apkHeader = new Uint8Array(apkBytes, 0, Math.min(4, apkBytes.byteLength));
    if (
      apkHeader.length < 4 ||
      apkHeader[0] !== 0x50 ||
      apkHeader[1] !== 0x4b ||
      apkHeader[2] !== 0x03 ||
      apkHeader[3] !== 0x04
    ) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "The GitHub release asset does not have an APK archive signature.",
      });
    }

    const storageId = await ctx.storage.store(
      new Blob([apkBytes], { type: APK_CONTENT_TYPE }),
    );
    const published: null = await ctx.runMutation(
      internal.content.publishImportedAndroidRelease,
      {
        id: target.id,
        release: {
          storageId,
          versionCode: latest.versionCode,
          versionName: latest.versionName,
          releaseNotes: latest.releaseNotes,
        },
      },
    );
    void published;

    return {
      tagName: latest.tagName,
      versionName: latest.versionName,
      versionCode: latest.versionCode,
      releaseNotes: latest.releaseNotes,
      releaseUrl: latest.releaseUrl,
    };
  },
});

export const deleteProject = mutation({
  args: { id: v.id("projects") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const project = await ctx.db.get("projects", args.id);
    if (!project) return null;
    // Storage files are deliberately retained: an image ID may be shared by other content.
    await ctx.db.delete("projects", args.id);
    return null;
  },
});

export const saveExperience = mutation({
  args: { experience: v.array(experienceValidator) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    assertBounded(args.experience, MAX_EXPERIENCE, "experience entries");
    const existing = await ctx.db.query("contentExperience").withIndex("by_order")
      .take(MAX_EXPERIENCE);
    for (const item of existing) await ctx.db.delete("contentExperience", item._id);
    for (const [order, item] of args.experience.entries()) {
      await ctx.db.insert("contentExperience", { ...item, order });
    }
    return null;
  },
});

export const saveSkillDomains = mutation({
  args: { skillDomains: v.array(skillDomainValidator) },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    assertBounded(args.skillDomains, MAX_SKILL_DOMAINS, "skill domains");
    const ids = new Set<string>();
    for (const domain of args.skillDomains) {
      if (ids.has(domain.id)) {
        throw new ConvexError({ code: "BAD_REQUEST", message: "Skill domain IDs must be unique." });
      }
      ids.add(domain.id);
    }
    const existing = await ctx.db.query("contentSkillDomains").withIndex("by_order")
      .take(MAX_SKILL_DOMAINS);
    for (const domain of existing) await ctx.db.delete("contentSkillDomains", domain._id);
    for (const [order, domain] of args.skillDomains.entries()) {
      const { id, ...fields } = domain;
      await ctx.db.insert("contentSkillDomains", { ...fields, domainId: id, order });
    }
    return null;
  },
});

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    await requireOwner(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});
