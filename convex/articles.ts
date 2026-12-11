import { ConvexError, v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { isOwnerIdentity } from "./shared/owner";

const articleVisibilityValidator = v.union(
  v.literal("public"),
  v.literal("unlisted"),
  v.literal("draft"),
);

const articleInputValidator = v.object({
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  bodyMarkdown: v.string(),
  tags: v.array(v.string()),
  visibility: articleVisibilityValidator,
});

const managerArticleValidator = v.object({
  _id: v.id("articles"),
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  bodyMarkdown: v.string(),
  tags: v.array(v.string()),
  visibility: articleVisibilityValidator,
  createdAt: v.number(),
  updatedAt: v.number(),
  publishedAt: v.union(v.number(), v.null()),
});

const publicArticleSummaryValidator = v.object({
  slug: v.string(),
  title: v.string(),
  excerpt: v.string(),
  tags: v.array(v.string()),
  publishedAt: v.number(),
  readingMinutes: v.number(),
});

const publicArticleValidator = publicArticleSummaryValidator.extend({
  bodyMarkdown: v.string(),
  updatedAt: v.number(),
  visibility: v.union(v.literal("public"), v.literal("unlisted")),
});

const MAX_ARTICLES = 100;
const MAX_BODY_LENGTH = 30_000;
const MAX_TAGS = 12;

type AuthCtx = Pick<QueryCtx, "auth"> | Pick<MutationCtx, "auth">;

async function requireOwner(ctx: AuthCtx): Promise<void> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new ConvexError({
      code: "UNAUTHENTICATED",
      message: "Please sign in.",
    });
  }
  if (!isOwnerIdentity(identity)) {
    throw new ConvexError({
      code: "FORBIDDEN",
      message: "This content is private.",
    });
  }
}

function assertValidSlug(slug: string): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message:
        "Article slugs must use lowercase letters, numbers, and single hyphens.",
    });
  }
}

function normalizeTags(tags: string[]): string[] {
  if (tags.length > MAX_TAGS) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: `Articles can have at most ${MAX_TAGS} tags.`,
    });
  }
  const normalized = tags.map((tag) => tag.trim()).filter(Boolean);
  if (normalized.some((tag) => tag.length > 40)) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "Tags must be 40 characters or fewer.",
    });
  }
  const unique = new Set(normalized.map((tag) => tag.toLowerCase()));
  if (unique.size !== normalized.length) {
    throw new ConvexError({
      code: "BAD_REQUEST",
      message: "Article tags must be unique.",
    });
  }
  return normalized;
}

function readingMinutes(bodyMarkdown: string): number {
  const wordCount = bodyMarkdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

async function assertUniqueSlug(
  ctx: MutationCtx,
  slug: string,
  currentId?: Id<"articles">,
): Promise<void> {
  const matchingArticle = await ctx.db
    .query("articles")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .unique();
  if (matchingArticle && matchingArticle._id !== currentId) {
    throw new ConvexError({
      code: "CONFLICT",
      message: "An article with this slug already exists.",
    });
  }
}

export const getPublicArticles = query({
  args: {},
  returns: v.array(publicArticleSummaryValidator),
  handler: async (ctx) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_visibility_and_publishedAt", (q) =>
        q.eq("visibility", "public"),
      )
      .order("desc")
      .take(MAX_ARTICLES);
    return articles.map((article) => ({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      tags: article.tags,
      publishedAt: article.publishedAt ?? article.createdAt,
      readingMinutes: readingMinutes(article.bodyMarkdown),
    }));
  },
});

export const getPublicArticleBySlug = query({
  args: { slug: v.string() },
  returns: v.union(v.null(), publicArticleValidator),
  handler: async (ctx, args) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!article || article.visibility === "draft") return null;
    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      bodyMarkdown: article.bodyMarkdown,
      tags: article.tags,
      visibility: article.visibility,
      publishedAt: article.publishedAt ?? article.createdAt,
      updatedAt: article.updatedAt,
      readingMinutes: readingMinutes(article.bodyMarkdown),
    };
  },
});

export const getPublicArticleSlugs = query({
  args: {},
  returns: v.array(v.string()),
  handler: async (ctx) => {
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_visibility_and_publishedAt", (q) =>
        q.eq("visibility", "public"),
      )
      .order("desc")
      .take(MAX_ARTICLES);
    return articles.map((article) => article.slug);
  },
});

export const getManagerArticles = query({
  args: {},
  returns: v.array(managerArticleValidator),
  handler: async (ctx) => {
    await requireOwner(ctx);
    const articles = await ctx.db
      .query("articles")
      .withIndex("by_updatedAt")
      .order("desc")
      .take(MAX_ARTICLES);
    return articles.map((article) => ({
      _id: article._id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      bodyMarkdown: article.bodyMarkdown,
      tags: article.tags,
      visibility: article.visibility,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
      publishedAt: article.publishedAt ?? null,
    }));
  },
});

export const saveArticle = mutation({
  args: {
    id: v.optional(v.id("articles")),
    article: articleInputValidator,
  },
  returns: v.id("articles"),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    assertValidSlug(args.article.slug);

    const title = args.article.title.trim();
    const excerpt = args.article.excerpt.trim();
    const bodyMarkdown = args.article.bodyMarkdown;
    if (!title || title.length > 120) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "Article titles must be between 1 and 120 characters.",
      });
    }
    if (!excerpt || excerpt.length > 300) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "Article excerpts must be between 1 and 300 characters.",
      });
    }
    if (!bodyMarkdown.trim() || bodyMarkdown.length > MAX_BODY_LENGTH) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: `Article content must be between 1 and ${MAX_BODY_LENGTH} characters.`,
      });
    }
    const tags = normalizeTags(args.article.tags);
    await assertUniqueSlug(ctx, args.article.slug, args.id);

    const now = Date.now();
    if (args.id) {
      const existing = await ctx.db.get("articles", args.id);
      if (!existing) {
        throw new ConvexError({
          code: "NOT_FOUND",
          message: "Article not found.",
        });
      }

      const fields = {
        ...args.article,
        title,
        excerpt,
        bodyMarkdown,
        tags,
        updatedAt: now,
      };
      if (args.article.visibility !== "draft") {
        const publishedAt =
          existing.visibility === "draft"
            ? now
            : (existing.publishedAt ?? existing.createdAt);
        await ctx.db.patch("articles", args.id, { ...fields, publishedAt });
      } else {
        await ctx.db.patch("articles", args.id, fields);
      }
      return args.id;
    }

    const existingArticles = await ctx.db
      .query("articles")
      .withIndex("by_updatedAt")
      .take(MAX_ARTICLES);
    if (existingArticles.length >= MAX_ARTICLES) {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "Article limit reached.",
      });
    }

    return await ctx.db.insert("articles", {
      ...args.article,
      title,
      excerpt,
      bodyMarkdown,
      tags,
      createdAt: now,
      updatedAt: now,
      ...(args.article.visibility === "draft" ? {} : { publishedAt: now }),
    });
  },
});

export const deleteArticle = mutation({
  args: { id: v.id("articles") },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const article = await ctx.db.get("articles", args.id);
    if (article) await ctx.db.delete("articles", args.id);
    return null;
  },
});
