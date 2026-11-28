import { IconArrowRight } from "@tabler/icons-react";
import type { PublicCategoryItem, PublicProductCard } from "../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";

export function FeaturedProductsSection({
  products,
  categories = [],
}: {
  products: PublicProductCard[];
  categories?: PublicCategoryItem[];
}) {
  if (products.length === 0 && categories.length === 0) return null;
  const visible = products.slice(0, 4);

  return (
    <section className="bg-card py-14 md:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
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

        {/* Typographic category index (categories have no photos) */}
        {categories.length > 0 && (
          <nav
            aria-label={t("home.categoriesTitle")}
            className="mt-6 flex flex-wrap items-center gap-2 border-y border-border/70 py-3"
          >
            <span className="mr-2 text-xs font-medium text-muted-foreground">Kategori:</span>
            <a
              href="/catalog"
              className="border border-foreground bg-foreground px-3 py-1 text-xs font-medium text-background transition-colors"
            >
              {t("common.allCategories")}
            </a>
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className="border border-border bg-background px-3 py-1 text-xs font-medium text-foreground/85 transition-colors hover:border-foreground hover:text-foreground"
              >
                {cat.name}
              </a>
            ))}
          </nav>
        )}

        {visible.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((product) => {
              const img = product.primaryImage ? mediaUrl(product.primaryImage, 800) : null;
              const srcSet = product.primaryImage ? mediaSrcSet(product.primaryImage) : undefined;

              return (
                <a key={product.id} href={`/catalog/${product.slug}`} className="group block">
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
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-4 text-sm text-muted-foreground">
                        {t("common.noPhotoYet")}
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-medium text-secondary">{product.categoryName}</p>
                    <h3 className="mt-0.5 font-serif text-lg font-bold tracking-tight text-foreground group-hover:text-primary">
                      {product.name}
                    </h3>
                    {product.shortDescriptionPlain && (
                      <p className="mt-1 line-clamp-1 text-sm text-foreground/75">
                        {product.shortDescriptionPlain}
                      </p>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
