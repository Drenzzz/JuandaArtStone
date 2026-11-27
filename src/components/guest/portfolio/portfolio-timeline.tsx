import { useEffect, useRef, useState } from "react";
import type { PublicProjectCard } from "../../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";

function scopeLabel(scope: string): string {
  switch (scope) {
    case "facade":
      return t("scope.facade");
    case "floor":
      return t("scope.floor");
    case "pool":
      return t("scope.pool");
    default:
      return t("scope.other");
  }
}

export function PortfolioTimeline({ items }: { items: PublicProjectCard[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [spinePercent, setSpinePercent] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSpinePercent(100);
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.55;
      const total = rect.height || 1;
      const traveled = viewportMid - rect.top;
      const pct = Math.min(100, Math.max(0, (traveled / total) * 100));
      setSpinePercent(pct);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="border border-border bg-card px-6 py-16 text-center">
        <p className="font-serif text-2xl text-foreground">Belum ada proyek pada kategori ini</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Pilih kategori lain atau lihat seluruh portofolio pemasangan kami.
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative space-y-14 lg:space-y-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-border lg:block"
      >
        <div
          className="w-full bg-primary transition-[height] duration-150 ease-out"
          style={{ height: `${spinePercent.toFixed(1)}%` }}
        />
      </div>

      {items.map((project, index) => {
        const isReversed = index % 2 === 1;
        return (
          <article
            key={project.id}
            className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <span
              aria-hidden="true"
              className="hidden h-3 w-3 -translate-x-1/2 rounded-full border-2 border-primary bg-background lg:absolute lg:left-1/2 lg:top-1/2 lg:block lg:-translate-y-1/2"
            />

            <div className={isReversed ? "lg:order-2 lg:col-span-6 lg:pl-8" : "lg:col-span-6 lg:pr-8"}>
              <a
                href={`/portfolio/${project.slug}`}
                className="group block aspect-[4/3] w-full overflow-hidden bg-muted"
              >
                {project.primaryImage ? (
                  <img
                    src={mediaUrl(project.primaryImage, 800)}
                    srcSet={mediaSrcSet(project.primaryImage)}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-secondary/60 px-6 text-center text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {project.categoryName}
                  </div>
                )}
              </a>
            </div>

            <div
              className={
                isReversed
                  ? "space-y-4 lg:order-1 lg:col-span-6 lg:pr-8 lg:text-right"
                  : "space-y-4 lg:col-span-6 lg:pl-8"
              }
            >
              <div
                className={`flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground ${
                  isReversed ? "lg:justify-end" : ""
                }`}
              >
                <span className="font-medium text-primary">{project.categoryName}</span>
                <span aria-hidden="true">•</span>
                <span>{project.year}</span>
                <span aria-hidden="true">•</span>
                <span>{scopeLabel(project.scope)}</span>
              </div>

              <h2 className="font-serif text-2xl font-normal leading-snug tracking-tight text-foreground md:text-3xl">
                <a href={`/portfolio/${project.slug}`} className="hover:text-primary">
                  {project.title}
                </a>
              </h2>

              <p className="text-sm text-muted-foreground">{project.location}</p>

              <div className="pt-2">
                <a
                  href={`/portfolio/${project.slug}`}
                  className="inline-flex min-h-11 items-center border border-border bg-card px-5 text-xs font-medium uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Lihat Detail Proyek →
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
