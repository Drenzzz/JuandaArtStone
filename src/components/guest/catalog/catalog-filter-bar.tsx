import { IconSearch } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../../lib/messages/id";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";

export interface CatalogFilterCategory {
  id: string;
  name: string;
  slug: string;
}

function buildCatalogHref(params: { category?: string; q?: string; sort?: string }) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "newest") sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}

export function CatalogFilterBar({
  categories,
  activeCategory,
  q,
  sort,
}: {
  categories: CatalogFilterCategory[];
  activeCategory: string;
  q: string;
  sort: string;
}) {
  return (
    <div className="sticky top-20 z-30 mx-auto -mt-8 w-full max-w-5xl px-4">
      <div className="rounded-2xl border border-border bg-card/95 p-4 shadow-lg backdrop-blur-md">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Category GET links (D-26, D-31) */}
          <nav
            aria-label="Filter kategori"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            <a
              href={buildCatalogHref({ q, sort })}
              aria-current={!activeCategory ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                !activeCategory
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-accent",
              )}
            >
              {t("common.allCategories")}
            </a>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <a
                  key={cat.id}
                  href={buildCatalogHref({ category: cat.slug, q, sort })}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground hover:bg-accent",
                  )}
                >
                  {cat.name}
                </a>
              );
            })}
          </nav>

          {/* Search & Sort GET */}
          <div className="flex flex-wrap items-center gap-3">
            <form action="/catalog" method="get" className="flex flex-1 items-center gap-2 sm:flex-initial">
              {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
              {sort && sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
              <label htmlFor="catalog-search" className="sr-only">
                {t("catalog.searchPlaceholder")}
              </label>
              <Input
                id="catalog-search"
                name="q"
                type="search"
                defaultValue={q}
                placeholder={t("catalog.searchPlaceholder")}
                className="h-11 w-full min-w-44 bg-background sm:w-56"
              />
              <Button type="submit" size="lg" className="h-11 shrink-0 rounded-none px-4">
                <IconSearch className="size-4" />
                <span className="sr-only sm:not-sr-only">{t("catalog.searchButton")}</span>
              </Button>
            </form>

            <div className="flex items-center gap-1 text-sm">
              <a
                href={buildCatalogHref({ category: activeCategory, q, sort: "newest" })}
                aria-current={sort !== "name" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center px-3 font-medium",
                  sort !== "name" ? "text-primary underline underline-offset-4" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("catalog.sortNewest")}
              </a>
              <a
                href={buildCatalogHref({ category: activeCategory, q, sort: "name" })}
                aria-current={sort === "name" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center px-3 font-medium",
                  sort === "name" ? "text-primary underline underline-offset-4" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("catalog.sortName")}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
