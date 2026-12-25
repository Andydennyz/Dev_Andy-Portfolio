import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { OWNER_EMAIL } from "./shared/owner";
import { modules } from "./test.setup";

const settings = {
  profile: {
    firstName: "Dennis",
    lastName: "Njoroge",
    handle: "andydennyz",
    roles: ["Software Developer"],
    location: "Nairobi · KE",
    base: "Laikipia, Kenya",
    since: 2024,
    email: "andywesonga@gmail.com",
    phone: "+254704565275",
    whatsapp: "https://wa.me/254704565275",
    github: "https://github.com/Andydennyz",
    photoUrl: "https://example.com/photo.jpg",
    cvUrl: "https://example.com/cv.pdf",
    languages: ["English", "Kiswahili"],
    summary: "Portfolio summary.",
    objective: "Portfolio objective.",
  },
  stats: [{ value: "2+", label: "Years in industry" }],
  education: {
    degree: "Bachelor of Education Science",
    school: "University of Eldoret",
    period: "09/2022 — 11/2026",
    location: "Eldoret, KE",
  },
  heroSignals: [{ name: "react", level: 90 }],
  interests: ["Open Source"],
  strengths: ["Problem-solving"],
};

const project = {
  slug: "portfolio",
  name: "Portfolio",
  tagline: "A personal site.",
  description: "Portfolio description.",
  category: "web-development" as const,
  status: "live" as const,
  featured: true,
  year: 2026,
  technologies: ["React"],
  highlights: ["Built a portfolio"],
  codename: "portfolio",
  images: [{
    type: "url" as const,
    url: "https://example.com/portfolio.jpg",
    alt: "Portfolio",
    caption: "Portfolio image",
  }],
  links: [{ label: "Live", url: "https://example.com", type: "live" as const }],
};

const initialContent = {
  settings,
  projects: [project],
  experience: [{
    company: "Example Co",
    role: "Engineer",
    period: "2025 — Present",
    location: "Nairobi",
    current: true,
    summary: "Example role.",
    tracks: [{ title: "Engineering", points: ["Built systems"] }],
  }],
  skillDomains: [{
    id: "software",
    title: "Software Development",
    path: "~/skills/dev",
    blurb: "Building software.",
    signals: [{ name: "typescript", level: 88 }],
    tools: ["TypeScript"],
  }],
};

function setup() {
  return convexTest(schema, modules);
}

describe("portfolio content", () => {
  it("returns null until content is initialized", async () => {
    expect(await setup().query(api.content.getPublicContent, {})).toBeNull();
  });

  it("refuses anonymous and stranger writes", async () => {
    const t = setup();
    const stranger = t.withIdentity({ email: "someone@example.com" });

    await expect(t.mutation(api.content.initialize, initialContent)).rejects.toThrow();
    await expect(stranger.mutation(api.content.initialize, initialContent)).rejects.toThrow();
    await expect(stranger.mutation(api.content.generateUploadUrl, {})).rejects.toThrow();
  });

  it("allows owner initialization and settings saves; exposes public content", async () => {
    const owner = setup().withIdentity({
      email: OWNER_EMAIL.toUpperCase(),
      emailVerified: true,
    });
    await owner.mutation(api.content.initialize, initialContent);

    const updatedSettings = {
      ...settings,
      profile: { ...settings.profile, firstName: "Andy" },
    };
    await owner.mutation(api.content.saveSettings, { settings: updatedSettings });

    const result = await owner.query(api.content.getPublicContent, {});
    expect(result?.settings.profile.firstName).toBe("Andy");
    expect(result?.settings.education.school).toBe("University of Eldoret");
    expect(result?.projects[0]?.slug).toBe("portfolio");
    expect(result?.projects[0]?.socialImage).toBe("");
    expect(await owner.query(api.content.getPublicProjectSlugs, {})).toEqual([
      "portfolio",
    ]);
    expect(result?.experience[0]?.company).toBe("Example Co");
    expect(result?.skillDomains[0]?.id).toBe("software");

    const managerContent = await owner.query(api.content.getManagerContent, {});
    expect(managerContent?.projects[0]?._id).toBeDefined();
  });

  it("rejects duplicate project slugs", async () => {
    const owner = setup().withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    await owner.mutation(api.content.initialize, initialContent);

    await expect(owner.mutation(api.content.saveProject, {
      project: { ...project, name: "Duplicate" },
    })).rejects.toThrow(/slug already exists/);
  });

  it("rejects invalid project slugs", async () => {
    const owner = setup().withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    await owner.mutation(api.content.initialize, initialContent);

    await expect(owner.mutation(api.content.saveProject, {
      project: { ...project, slug: "Portfolio project" },
    })).rejects.toThrow(/lowercase letters, numbers, and single hyphens/);
  });

  it("keeps unlisted projects link-accessible and hides drafts from public queries", async () => {
    const owner = setup().withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    await owner.mutation(api.content.initialize, initialContent);
    await owner.mutation(api.content.saveProject, {
      project: {
        ...project,
        slug: "unlisted-project",
        socialImage: "https://example.com/unlisted-preview.jpg",
        visibility: "unlisted",
      },
    });
    await owner.mutation(api.content.saveProject, {
      project: { ...project, slug: "draft-project", visibility: "draft" },
    });

    const publicContent = await owner.query(api.content.getPublicContent, {});
    expect(publicContent?.projects.map((item) => item.slug)).toEqual(["portfolio"]);
    expect(publicContent?.projects[0]?.visibility).toBe("public");

    const unlisted = await owner.query(api.content.getPublicProjectBySlug, {
      slug: "unlisted-project",
    });
    expect(unlisted?.visibility).toBe("unlisted");
    expect(unlisted?.socialImage).toBe(
      "https://example.com/unlisted-preview.jpg",
    );
    expect(await owner.query(api.content.getPublicProjectBySlug, {
      slug: "draft-project",
    })).toBeNull();

    const managerContent = await owner.query(api.content.getManagerContent, {});
    expect(managerContent?.projects.map((item) => item.visibility)).toEqual([
      "public",
      "unlisted",
      "draft",
    ]);
    expect(
      await owner.query(api.content.getPublicProjectSlugs, {}),
    ).toEqual(["portfolio"]);

    const publicProject = managerContent?.projects.find(
      (item) => item.slug === "portfolio",
    );
    if (!publicProject) throw new Error("Expected the seeded portfolio project.");
    await owner.mutation(api.content.saveProject, {
      id: publicProject._id,
      project: { ...project, visibility: "draft" },
    });
    expect(await owner.query(api.content.getPublicProjectBySlug, {
      slug: "portfolio",
    })).toBeNull();
  });

  it("requires the owner to generate upload URLs", async () => {
    const t = setup();
    await expect(t.mutation(api.content.generateUploadUrl, {})).rejects.toThrow();
    const stranger = t.withIdentity({ email: "someone@example.com" });
    await expect(stranger.mutation(api.content.generateUploadUrl, {})).rejects.toThrow();

    const owner = t.withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    expect(await owner.mutation(api.content.generateUploadUrl, {})).toMatch(/^https?:\/\//);
  });

  it("publishes Android releases and rejects non-increasing version codes", async () => {
    const owner = setup().withIdentity({ email: OWNER_EMAIL, emailVerified: true });
    await owner.mutation(api.content.initialize, {
      ...initialContent,
      projects: [{ ...project, category: "software" as const }],
    });
    const managerContent = await owner.query(api.content.getManagerContent, {});
    const storedProject = managerContent?.projects[0];
    if (!storedProject) throw new Error("Expected the seeded software project.");
    expect(await owner.query(api.content.getPublicAndroidReleaseBySlug, {
      slug: "portfolio",
    })).toBeNull();

    const storageId = await owner.run((ctx) =>
      ctx.storage.store(new Blob(["apk"], {
        type: "application/vnd.android.package-archive",
      })),
    );
    const release = {
      storageId,
      versionCode: 12,
      versionName: "1.0.11",
      releaseNotes: "Improvements and fixes",
    };
    const stranger = setup().withIdentity({ email: "someone@example.com" });
    await expect(stranger.mutation(api.content.publishAndroidRelease, {
      id: storedProject._id,
      release,
    })).rejects.toThrow();
    await owner.mutation(api.content.publishAndroidRelease, {
      id: storedProject._id,
      release,
    });

    const publicProject = await owner.query(
      api.content.getPublicProjectBySlug,
      { slug: "portfolio" },
    );
    expect(publicProject?.androidRelease).toEqual({
      versionCode: release.versionCode,
      versionName: release.versionName,
      releaseNotes: release.releaseNotes,
    });
    expect((await owner.query(api.content.getPublicContent, {}))
      ?.projects[0]?.androidRelease).toEqual(publicProject?.androidRelease);
    expect(await owner.query(api.content.getPublicAndroidReleaseBySlug, {
      slug: "portfolio",
    })).toMatchObject({
      versionCode: release.versionCode,
      versionName: release.versionName,
      releaseNotes: release.releaseNotes,
    });

    await expect(owner.mutation(api.content.publishAndroidRelease, {
      id: storedProject._id,
      release: { ...release, versionCode: 12 },
    })).rejects.toThrow(/versionCode must be a positive integer higher/);
  });

  it("rejects the owner address when the provider has not verified it", async () => {
    const unverifiedOwner = setup().withIdentity({
      email: OWNER_EMAIL,
      emailVerified: false,
    });

    await expect(
      unverifiedOwner.mutation(api.content.initialize, initialContent),
    ).rejects.toThrow();
    await expect(
      unverifiedOwner.query(api.content.getManagerContent, {}),
    ).rejects.toThrow();
  });
});
