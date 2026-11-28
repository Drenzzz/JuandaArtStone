import { useEffect, useRef } from "react";
import type { PublicProductCard } from "../../../database/drizzle/queries/public";
import { gsap, prefersReducedMotion } from "../../../lib/gsap";
import { t } from "../../../lib/messages/id";
import { ProductCard } from "./product-card";

export function ProductGrid({ items }: { items: PublicProductCard[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current || items.length === 0 || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-catalog-card]", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
    }, gridRef);

    return () => ctx.revert();
  }, [items.length]);

  if (items.length === 0) {
    return (
      <div className="jas-mineral-gradient rounded-2xl border border-border/70 px-6 py-16 text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">{t("catalog.emptyTitle")}</h2>
        <p className="mx-auto mt-2 max-w-md text-base text-foreground/75">
          {t("catalog.emptyDescription")}
        </p>
        <a
          href="/catalog"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {t("common.allCategories")}
        </a>
      </div>
    );
  }

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {items.map((item) => (
        <ProductCard key={item.id} product={item} />
      ))}
    </div>
  );
}
