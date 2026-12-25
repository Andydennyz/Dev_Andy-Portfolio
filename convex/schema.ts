import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  contentSettings: defineTable({
    key: v.literal("main"),
    settings: v.object({
      profile: v.object({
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
      }),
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
    }),
  }).index("by_key", ["key"]),

  contentExperience: defineTable({
    order: v.number(),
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
  }).index("by_order", ["order"]),

  contentSkillDomains: defineTable({
    domainId: v.string(),
    order: v.number(),
    title: v.string(),
    path: v.string(),
    blurb: v.string(),
    signals: v.array(v.object({ name: v.string(), level: v.number() })),
    tools: v.array(v.string()),
  })
    .index("by_domainId", ["domainId"])
    .index("by_order", ["order"]),

  projects: defineTable({
    slug: v.string(),
    socialImage: v.optional(v.string()),
    visibility: v.optional(v.union(
      v.literal("public"),
      v.literal("unlisted"),
      v.literal("draft"),
    )),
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
    images: v.array(v.union(
      v.object({
        type: v.literal("url"),
        url: v.string(),
        alt: v.string(),
        caption: v.string(),
      }),
      v.object({
        type: v.literal("storage"),
        storageId: v.id("_storage"),
        alt: v.string(),
        caption: v.string(),
      }),
    )),
    links: v.array(v.object({
      label: v.string(),
      url: v.string(),
      type: v.union(v.literal("github"), v.literal("live"), v.literal("docs")),
    })),
    androidRelease: v.optional(v.object({
      storageId: v.id("_storage"),
      versionCode: v.number(),
      versionName: v.string(),
      releaseNotes: v.string(),
    })),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  articles: defineTable({
    slug: v.string(),
    title: v.string(),
    excerpt: v.string(),
    bodyMarkdown: v.string(),
    tags: v.array(v.string()),
    visibility: v.union(
      v.literal("public"),
      v.literal("unlisted"),
      v.literal("draft"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
    publishedAt: v.optional(v.number()),
  })
    .index("by_slug", ["slug"])
    .index("by_visibility_and_publishedAt", ["visibility", "publishedAt"])
    .index("by_updatedAt", ["updatedAt"]),

  users: defineTable({
    tokenIdentifier: v.string(),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  }).index("by_token", ["tokenIdentifier"]),

  // Messages sent through the portfolio contact form.
  messages: defineTable({
    name: v.string(),
    email: v.string(),
    topic: v.string(),
    body: v.string(),
    createdAt: v.string(),
    // Older rows have no flag and are treated as unread.
    read: v.optional(v.boolean()),
  })
    .index("by_createdAt", ["createdAt"])
    .index("by_email_and_createdAt", ["email", "createdAt"]),
});
