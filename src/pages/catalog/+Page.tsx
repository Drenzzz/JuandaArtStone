import { useData } from "vike-react/useData";
import { CatalogFilterBar } from "../../components/guest/catalog/catalog-filter-bar";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { CatalogPagination } from "../../components/guest/catalog/catalog-pagination";
import { ProductGrid } from "../../components/guest/catalog/product-grid";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { t } from "../../lib/messages/id";
import type { data } from "./+data";

export default function Page() {
  const { settings, categories, activeCategory, items, pagination, query } =
    useData<Awaited<ReturnType<typeof data>>>();

  return (
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead
        title={activeCategory ? activeCategory.name : t("catalog.title")}
        subtitle={t("catalog.subtitle")}
      />

      <CatalogFilterBar
        categories={categories}
        activeCategory={query.category}
        q={query.q}
        sort={query.sort}
      />

      <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8 md:py-16">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-10 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        <p className="mb-8 text-sm text-muted-foreground">
          {t("catalog.showingCount", { count: pagination.total })}
        </p>

        <ProductGrid items={items} />

        <CatalogPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          query={query}
        />
      </section>
    </GuestShell>
  );
}
