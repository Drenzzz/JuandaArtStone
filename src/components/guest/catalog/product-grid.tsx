import type { PublicProductCard } from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";
import { ProductCard } from "./product-card";

export function ProductGrid({ items }: { items: PublicProductCard[] }) {
  if (items.length === 0) {
    return (
      <div className="bg-card px-6 py-16 text-center">
        <h2 className="font-serif text-2xl font-bold">{t("catalog.emptyTitle")}</h2>
        <p className="mx-auto mt-2 max-w-md text-base text-foreground/75">
          {t("catalog.emptyDescription")}
        </p>
        <a
          href="/catalog"
          className="mt-6 inline-flex min-h-11 items-center bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          {t("common.allCategories")}
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ProductCard key={item.id} product={item} />
      ))}
    </div>
  );
}
