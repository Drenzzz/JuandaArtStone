import { IconArrowRight } from "@tabler/icons-react";
import type { PublicProductCard } from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";
import { ProductCard } from "../catalog/product-card";

export function RelatedContent({ products }: { products: PublicProductCard[] }) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t("product.relatedProducts")}
        </h2>
        <a
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4"
        >
          {t("common.viewAllCatalog")}
          <IconArrowRight className="size-4" />
        </a>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.slice(0, 4).map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
