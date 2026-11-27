import { useEffect, useRef } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import type { PublicProductCard } from "../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";
import { Tilt } from "../ui/tilt";

export function FeaturedProductsSection({ products }: { products: PublicProductCard[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !sectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: { revert: () => void } | undefined;
    void import("gsap").then(async ({ default: gsap }) => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      if (!sectionRef.current) return;
      ctx = gsap.context(() => {
        gsap.from("[data-featured-card]", {
          scale: 0.92,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        });
      }, sectionRef);
    });

    return () => {
      ctx?.revert();
    };
  }, []);

  if (products.length === 0) return null;

  return (
    <section ref={sectionRef} className="bg-card py-20 md:py-28">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
              {t("home.featuredTitle")}
            </h2>
            <p className="mt-3 max-w-xl text-base text-foreground/80">
              {t("home.featuredSubtitle")}
            </p>
          </div>
          <a
            href="/catalog"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
          >
            {t("common.viewAllCatalog")}
            <IconArrowRight className="size-4" />
          </a>
        </div>

        {/* CF-001: 4 featured products pada grid 4 kolom desktop */}
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => {
            const img = product.primaryImage ? mediaUrl(product.primaryImage, 800) : null;
            const srcSet = product.primaryImage ? mediaSrcSet(product.primaryImage) : undefined;
            return (
              <div key={product.id} data-featured-card>
                <Tilt>
                  <a href={`/catalog/${product.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                      {img ? (
                        <img
                          src={img}
                          srcSet={srcSet}
                          sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw"
                          alt={product.primaryImage?.altText || product.name}
                          width={product.primaryImage?.width || 800}
                          height={product.primaryImage?.height || 1000}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center p-4 text-sm text-muted-foreground">
                          {t("common.noPhotoYet")}
                        </div>
                      )}
                    </div>
                    <div className="mt-4">
                      <p className="text-sm font-medium text-secondary">{product.categoryName}</p>
                      <h3 className="mt-1 font-serif text-xl font-bold tracking-tight group-hover:text-primary">
                        {product.name}
                      </h3>
                      {product.shortDescriptionPlain && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/75">
                          {product.shortDescriptionPlain}
                        </p>
                      )}
                    </div>
                  </a>
                </Tilt>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
