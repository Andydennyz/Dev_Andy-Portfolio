import { convexTest } from "convex-test";
import { describe, expect, it } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { OWNER_EMAIL } from "./shared/owner";
import { modules } from "./test.setup";

const publicArticle = {
  slug: "wireguard-routing",
  title: "Debugging WireGuard routes",
  excerpt: "A practical checklist for diagnosing tunnel reachability.",
  bodyMarkdown: "network ".repeat(201),
  tags: ["Networking", "Linux"],
  visibility: "public" as const,
};

function setup() {
  return convexTest(schema, modules);
}

describe("technical articles", () => {
  it("publishes searchable summaries with calculated reading time", async () => {
    const owner = setup().withIdentity({
      email: OWNER_EMAIL,
      emailVerified: true,
    });
    await owner.mutation(api.articles.saveArticle, {
      article: publicArticle,
    });

    const articles = await owner.query(api.articles.getPublicArticles, {});
    expect(articles).toEqual([
      {
        slug: publicArticle.slug,
        title: publicArticle.title,
        excerpt: publicArticle.excerpt,
        tags: publicArticle.tags,
        publishedAt: expect.any(Number),
        readingMinutes: 2,
      },
    ]);
    expect(await owner.query(api.articles.getPublicArticleSlugs, {})).toEqual([
      publicArticle.slug,
    ]);
    expect(
      (
        await owner.query(api.articles.getPublicArticleBySlug, {
          slug: publicArticle.slug,
        })
      )?.bodyMarkdown,
    ).toBe(publicArticle.bodyMarkdown);
  });

  it("keeps unlisted articles link-accessible and drafts private", async () => {
    const owner = setup().withIdentity({
      email: OWNER_EMAIL,
      emailVerified: true,
    });
    await owner.mutation(api.articles.saveArticle, {
      article: { ...publicArticle, visibility: "unlisted" },
    });
    await owner.mutation(api.articles.saveArticle, {
      article: {
        ...publicArticle,
        slug: "linux-lab-notes",
        visibility: "draft",
      },
    });

    expect(await owner.query(api.articles.getPublicArticles, {})).toEqual([]);
    expect(await owner.query(api.articles.getPublicArticleSlugs, {})).toEqual(
      [],
    );
    expect(
      (
        await owner.query(api.articles.getPublicArticleBySlug, {
          slug: publicArticle.slug,
        })
      )?.visibility,
    ).toBe("unlisted");
    expect(
      await owner.query(api.articles.getPublicArticleBySlug, {
        slug: "linux-lab-notes",
      }),
    ).toBeNull();
    expect(
      (await owner.query(api.articles.getManagerArticles, {})).map(
        (article) => article.visibility,
      ),
    ).toEqual(["draft", "unlisted"]);
  });

  it("rejects unauthorized writes, invalid slugs, and duplicate tags", async () => {
    const t = setup();
    await expect(
      t.mutation(api.articles.saveArticle, { article: publicArticle }),
    ).rejects.toThrow();

    const owner = t.withIdentity({
      email: OWNER_EMAIL,
      emailVerified: true,
    });
    await expect(
      owner.mutation(api.articles.saveArticle, {
        article: { ...publicArticle, slug: "Bad Slug" },
      }),
    ).rejects.toThrow(/lowercase letters, numbers, and single hyphens/);
    await expect(
      owner.mutation(api.articles.saveArticle, {
        article: {
          ...publicArticle,
          tags: ["Linux", "linux"],
        },
      }),
    ).rejects.toThrow(/tags must be unique/);
  });
});
