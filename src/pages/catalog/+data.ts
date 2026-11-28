import type { PageContextServer } from "vike/types";
import { listPublicCatalog } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildCategoryListingSeo, buildMeta } from "../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const search = pageContext.urlParsed.search ?? {};
  const q = search.q ?? "";
  const category = search.category ?? "";
  const sort = search.sort ?? "newest";
  const page = Math.max(1, Number.parseInt(search.page ?? "1", 10) || 1);

  const catalog = await listPublicCatalog({ q, category, sort, page, limit: 12 });

  const hasSearchOrFilterParams = Boolean(q || sort !== "newest" || page > 1);
  const seoInfo = buildCategoryListingSeo({
    basePath: "/catalog",
    categorySlug: catalog.activeCategory?.slug ?? (category || null),
    categoryDescriptionPlain: catalog.activeCategory?.descriptionPlain ?? null,
    hasSearchOrFilterParams,
  });

  const title = catalog.activeCategory
    ? `${catalog.activeCategory.name} | ${t("catalog.title")} | ${catalog.settings.siteName}`
    : `${t("catalog.title")} | ${catalog.settings.siteName}`;
  const description =
    catalog.activeCategory?.descriptionPlain?.slice(0, 160) || t("catalog.subtitle");

  const meta = buildMeta({
    title,
    description,
    canonicalPath: seoInfo.canonicalPath,
    noindex: seoInfo.noindex,
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.catalog"), path: "/catalog" },
      ...(catalog.activeCategory
        ? [{ name: catalog.activeCategory.name, path: `/catalog?category=${catalog.activeCategory.slug}` }]
        : []),
    ]),
  ];

  return {
    settings: catalog.settings,
    categories: catalog.categories,
    activeCategory: catalog.activeCategory,
    items: catalog.items,
    pagination: catalog.meta,
    query: catalog.query,
    meta,
    jsonLd,
  };
}
