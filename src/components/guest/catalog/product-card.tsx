import { IconArrowRight } from "@tabler/icons-react";
import type { PublicProductCard } from "../../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";

export function ProductCard({ product }: { product: PublicProductCard }) {
  const img = product.primaryImage ? mediaUrl(product.primaryImage, 800) : null;
  const srcSet = product.primaryImage ? mediaSrcSet(product.primaryImage) : undefined;
  const specSummary = [product.finish, product.size].filter(Boolean).join(" · ");

  return (
    <a
      data-catalog-card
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

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-medium text-secondary">{product.categoryName}</p>
        <h2 className="mt-1 font-serif text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
          {product.name}
        </h2>
        {product.shortDescriptionPlain && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-foreground/75">
            {product.shortDescriptionPlain}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5 text-xs text-muted-foreground">
          <span className="truncate">{specSummary || "Detail spesifikasi"}</span>
          <IconArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
      </div>
    </a>
  );
}
