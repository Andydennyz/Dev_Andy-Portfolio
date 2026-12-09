import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";

// three.js touches browser globals, so it is only loaded on the client.
const NetworkScene = lazy(() => import("./network-scene.tsx"));

function SceneFallback() {
  return (
    <div className="grid size-full place-items-center">
      <div className="size-48 rounded-full bg-[radial-gradient(circle,oklch(0.63_0.2_282/0.45),transparent_70%)] blur-xl" />
    </div>
  );
}

export default function HeroScene({ className }: { className?: string }) {
  return (
    <div className={className}>
      <ClientOnly fallback={<SceneFallback />}>
        <Suspense fallback={<SceneFallback />}>
          <NetworkScene />
        </Suspense>
      </ClientOnly>
    </div>
  );
}
