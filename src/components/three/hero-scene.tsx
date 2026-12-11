import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";

// three.js touches browser globals, so it is only loaded on the client.
const NetworkScene = lazy(() => import("./network-scene.tsx"));

function SceneFallback() {
  return (
    <div className="grid size-full place-items-center">
      <div className="size-32 rounded-full bg-[radial-gradient(circle,oklch(0.63_0.2_282/0.45),transparent_70%)] blur-xl md:size-48" />
    </div>
  );
}

export default function HeroScene({ className }: { className?: string }) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!mobile.matches && !reducedMotion.matches);

    update();
    mobile.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);
    return () => {
      mobile.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const element = sceneRef.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? false),
      { rootMargin: "160px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sceneRef} className={className} aria-hidden="true">
      {enabled && inView ? (
        <ClientOnly fallback={<SceneFallback />}>
          <Suspense fallback={<SceneFallback />}>
            <NetworkScene />
          </Suspense>
        </ClientOnly>
      ) : (
        <SceneFallback />
      )}
    </div>
  );
}
