import { createFileRoute } from "@tanstack/react-router";
import Disciplines from "@/components/home/disciplines.tsx";
import FeaturedProjects from "@/components/home/featured-projects.tsx";
import Hero from "@/components/home/hero.tsx";
import CtaBand from "@/components/site/cta-band.tsx";

export const Route = createFileRoute("/")({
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
