import { IconArrowRight } from "@tabler/icons-react";
import type { PublicProductCard } from "../../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";

export function ProductCard({ product }: { product: PublicProductCard }) {
  const img = product.primaryImage ? mediaUrl(product.primaryImage, 800) : null;
  const srcSet = product.primaryImage ? mediaSrcSet(product.primaryImage) : undefined;

  return (
    <a href={`/catalog/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {img ? (
          <img
            src={img}
            srcSet={srcSet}
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"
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

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
            {product.categoryName}
          </p>
          <h2 className="mt-1 font-serif text-xl font-bold tracking-tight group-hover:text-primary md:text-2xl">
            {product.name}
          </h2>
          {product.shortDescriptionPlain && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/75">
              {product.shortDescriptionPlain}
            </p>
          )}
        </div>
        <IconArrowRight className="mt-6 size-4 shrink-0 text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
    </a>
  );
}
