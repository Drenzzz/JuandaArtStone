import { useEffect, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconMaximize } from "@tabler/icons-react";
import { cn } from "cn";
import type { PublicMediaImage } from "../../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { Dialog, DialogContent, DialogTitle } from "../../ui/dialog";

export function ProductGallery({
  images,
  productName,
}: {
  images: PublicMediaImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0;
  const active = images[safeIndex];

  useEffect(() => {
    if (!lightboxOpen || images.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, images.length]);

  if (images.length === 0 || !active) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-3xl border border-border/60 bg-muted p-8 text-center text-base text-muted-foreground">
        {t("common.noPhotoYet")}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border/60 bg-muted">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={`Perbesar foto ${active.altText || productName}`}
          className="relative block h-full w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={mediaUrl(active, 1600)}
            srcSet={mediaSrcSet(active)}
            sizes="(max-width:1024px) 100vw, 55vw"
            alt={active.altText || productName}
            width={active.width || 1200}
            height={active.height || 900}
            fetchPriority="high"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <span className="absolute right-4 bottom-4 flex size-11 items-center justify-center rounded-full bg-neutral-950/75 text-white backdrop-blur-xs transition-transform duration-300 group-hover:scale-105">
            <IconMaximize className="size-5" aria-hidden="true" />
          </span>
        </button>
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto p-1">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              aria-pressed={idx === safeIndex}
              aria-label={`Lihat foto ${idx + 1}: ${img.altText || productName}`}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                idx === safeIndex
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              <img
                src={mediaUrl(img, 400)}
                alt={img.altText || productName}
                width={img.width || 400}
                height={img.height || 400}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox menggunakan Dialog shadcn/ui Base UI (D-46) */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl rounded-3xl border-0 bg-neutral-950 p-4 text-white sm:max-w-4xl">
          <DialogTitle className="sr-only">{active.altText || productName}</DialogTitle>
          <div className="relative flex items-center justify-center">
            <img
              src={mediaUrl(active, 1600)}
              alt={active.altText || productName}
              width={active.width || 1600}
              height={active.height || 1200}
              className="max-h-[78dvh] w-auto rounded-2xl object-contain"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label={t("common.previous")}
                  onClick={() => setActiveIndex((prev) => (prev - 1 + images.length) % images.length)}
                  className="absolute left-3 flex size-11 items-center justify-center rounded-full bg-black/75 text-white backdrop-blur-xs transition-colors hover:bg-black"
                >
                  <IconChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label={t("common.next")}
                  onClick={() => setActiveIndex((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 flex size-11 items-center justify-center rounded-full bg-black/75 text-white backdrop-blur-xs transition-colors hover:bg-black"
                >
                  <IconChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          {active.altText && (
            <p className="text-center text-sm text-white/80">{active.altText}</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
