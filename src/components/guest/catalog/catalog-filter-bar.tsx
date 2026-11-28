import { IconSearch, IconX } from "@tabler/icons-react";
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
  activeCategoryName,
  q,
  sort,
}: {
  categories: CatalogFilterCategory[];
  activeCategory: string;
  activeCategoryName?: string | null;
  q: string;
  sort: string;
}) {
  const hasFilters = Boolean(activeCategory || q);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-border/80 bg-card/90 p-3 sm:p-4">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Category GET links */}
          <nav
            aria-label="Filter kategori"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
          >
            <a
              href={buildCatalogHref({ q, sort })}
              aria-current={!activeCategory ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                !activeCategory
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/80 text-foreground hover:bg-accent",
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
                    "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/80 text-foreground hover:bg-accent",
                  )}
                >
                  {cat.name}
                </a>
              );
            })}
          </nav>

          {/* Search & Sort GET */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <form action="/catalog" method="get" className="flex flex-1 items-center gap-2 sm:flex-initial">
              {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
              {sort && sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
              <label htmlFor="catalog-search" className="sr-only">
                {t("catalog.searchPlaceholder")}
              </label>
              <div className="relative flex-1 sm:w-56">
                <Input
                  id="catalog-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder={t("catalog.searchPlaceholder")}
                  className={cn(
                    "h-10 w-full rounded-full border-border/80 bg-background px-4 text-sm",
                    q ? "pr-9" : "",
                  )}
                />
                {q && (
                  <a
                    href={buildCatalogHref({ category: activeCategory, sort })}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <IconX className="size-3.5" />
                  </a>
                )}
              </div>
              <Button type="submit" size="default" className="h-10 shrink-0 rounded-full px-5 text-sm font-semibold">
                <IconSearch className="size-4" />
                <span className="sr-only sm:not-sr-only">{t("catalog.searchButton")}</span>
              </Button>
            </form>

            <div className="inline-flex items-center rounded-full bg-muted/80 p-1 text-sm">
              <a
                href={buildCatalogHref({ category: activeCategory, q, sort: "newest" })}
                aria-current={sort !== "name" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors sm:text-sm",
                  sort !== "name"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("catalog.sortNewest")}
              </a>
              <a
                href={buildCatalogHref({ category: activeCategory, q, sort: "name" })}
                aria-current={sort === "name" ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-medium transition-colors sm:text-sm",
                  sort === "name"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t("catalog.sortName")}
              </a>
            </div>
          </div>
        </div>
      </div>

      {hasFilters && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground sm:text-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>Filter aktif:</span>
            {activeCategoryName && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                {activeCategoryName}
              </span>
            )}
            {q && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                &ldquo;{q}&rdquo;
              </span>
            )}
          </div>
          <a
            href="/catalog"
            className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Reset filter
          </a>
        </div>
      )}
    </div>
  );
}
