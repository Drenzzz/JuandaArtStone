import { useEffect, useRef } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import type { PublicProductCard } from "../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../lib/cdn";
import { gsap, prefersReducedMotion } from "../../lib/gsap";
import { t } from "../../lib/messages/id";

export function FeaturedProductsSection({ products }: { products: PublicProductCard[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-product-card]", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-product-grid]",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (products.length === 0) return null;
  const visible = products.slice(0, 4);

  return (
    <section ref={sectionRef} className="bg-background py-12 md:py-18">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-4xl">
              {t("home.featuredTitle")}
            </h2>
            <p className="mt-2 max-w-xl text-base text-foreground/75">
              {t("home.featuredSubtitle")}
            </p>
          </div>
          <a
            href="/catalog"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
          >
            {t("common.viewAllCatalog")}
            <IconArrowRight className="size-4" />
          </a>
        </div>

        <div
          data-product-grid
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((product) => {
            const img = product.primaryImage ? mediaUrl(product.primaryImage, 800) : null;
            const srcSet = product.primaryImage ? mediaSrcSet(product.primaryImage) : undefined;

            return (
              <a
                key={product.id}
                data-product-card
                href={`/catalog/${product.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-border"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  {img ? (
                    <img
                      src={img}
                      srcSet={srcSet}
                      sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
                      alt={product.primaryImage?.altText || product.name}
                      width={product.primaryImage?.width || 800}
                      height={product.primaryImage?.height || 600}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-4 text-sm text-muted-foreground">
                      {t("common.noPhotoYet")}
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium text-secondary">{product.categoryName}</p>
                  <h3 className="mt-1 font-serif text-lg font-bold tracking-tight text-foreground group-hover:text-primary">
                    {product.name}
                  </h3>
                  {product.shortDescriptionPlain && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-foreground/75">
                      {product.shortDescriptionPlain}
                    </p>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
