import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog.tsx";
import type { ProjectImage } from "@/lib/project-types.ts";
import { cn } from "@/lib/utils.ts";

type ProjectGalleryProps = { images: ProjectImage[]; codename: string };

/** Featured image + thumbnail strip, with a full-screen lightbox. */
export default function ProjectGallery({ images, codename }: ProjectGalleryProps) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  if (images.length === 0) return null;

  const current = images[active];
  const step = (delta: number) =>
    setActive((i) => (i + delta + images.length) % images.length);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-xl border border-white/10 bg-card lg:aspect-[2/1]"
        aria-label={`Open ${current.alt} full screen`}
      >
        <img
          src={current.src}
          alt={current.alt}
          className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 font-mono text-[10px] tracking-[0.2em] text-white/80 uppercase">
          <span>
            ~/{codename}/screens · {String(active + 1).padStart(2, "0")}/
            {String(images.length).padStart(2, "0")}
          </span>
          <Maximize2 className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <p className="absolute bottom-4 left-4 text-left text-sm text-white/90 sm:text-base">
          {current.caption}
        </p>
      </button>

      {images.length > 1 ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show ${image.alt}`}
              className={cn(
                "relative aspect-video w-32 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all sm:w-40",
                i === active
                  ? "border-primary shadow-[0_0_20px_-6px_oklch(0.63_0.2_282)]"
                  : "border-white/10 opacity-60 hover:opacity-100",
              )}
            >
              <img src={image.src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[min(96vw,1400px)] gap-0 overflow-hidden border-white/10 bg-background/95 p-0 sm:max-w-[min(96vw,1400px)]">
          <DialogTitle className="sr-only">{current.alt}</DialogTitle>
          <div className="relative bg-black">
            <AnimatePresence mode="wait">
              <motion.img
                key={current.src}
                src={current.src}
                alt={current.alt}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="max-h-[80vh] w-full object-contain"
              />
            </AnimatePresence>
            {images.length > 1 ? (
              <>
                <LightboxArrow side="left" onClick={() => step(-1)} />
                <LightboxArrow side="right" onClick={() => step(1)} />
              </>
            ) : null}
          </div>
          <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 font-mono text-[11px] text-muted-foreground">
            <span className="text-foreground/90">{current.caption}</span>
            <span>
              {active + 1} / {images.length}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LightboxArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous image" : "Next image"}
      className={cn(
        "absolute top-1/2 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur transition-colors hover:border-primary hover:bg-primary/30",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
