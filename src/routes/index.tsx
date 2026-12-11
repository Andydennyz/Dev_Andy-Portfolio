import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@/convex/_generated/api.js";
import Disciplines from "@/components/home/disciplines.tsx";
import FeaturedProjects from "@/components/home/featured-projects.tsx";
import Hero from "@/components/home/hero.tsx";
import CtaBand from "@/components/site/cta-band.tsx";
import { education as defaultEducation } from "@/lib/experience.ts";
import { profile as defaultProfile } from "@/lib/profile.ts";
import { site } from "@/lib/site.ts";
import { skillDomains as defaultSkillDomains } from "@/lib/skills.ts";

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(
      convexQuery(api.content.getPublicContent, {}),
    ),
  head: ({ loaderData }) => {
    const profile = loaderData?.settings.profile ?? defaultProfile;
    const education = loaderData?.settings.education ?? defaultEducation;
    const skillDomains = loaderData?.skillDomains ?? defaultSkillDomains;
    const title = site.name;
    const description = (profile.summary || site.tagline)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const person = {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: `${profile.firstName} ${profile.lastName}`,
      alternateName: `@${profile.handle}`,
      url: site.url,
      image: profile.photoUrl || undefined,
      description,
      jobTitle: profile.roles,
      email: profile.email || undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: profile.location,
        addressCountry: "KE",
      },
      alumniOf: education.school
        ? { "@type": "CollegeOrUniversity", name: education.school }
        : undefined,
      knowsAbout: [...new Set([
        ...profile.roles,
        ...skillDomains.map((domain) => domain.title),
      ])],
      sameAs: [profile.github, profile.whatsapp].filter((value) =>
        /^https?:\/\//i.test(value),
      ),
    };

    return {
      links: [{ rel: "canonical", href: `${site.url}/` }],
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: `${site.url}/` },
        ...(profile.photoUrl
          ? [
              { property: "og:image", content: profile.photoUrl },
              { property: "og:image:alt", content: `Portrait of ${person.name}` },
            ]
          : []),
        {
          name: "twitter:card",
          content: profile.photoUrl ? "summary_large_image" : "summary",
        },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        ...(profile.photoUrl
          ? [{ name: "twitter:image", content: profile.photoUrl }]
          : []),
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(person).replace(/</g, "\\u003c"),
        },
      ],
    };
  },
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <Disciplines />
      <FeaturedProjects />
      <CtaBand />
    </>
  );
}
