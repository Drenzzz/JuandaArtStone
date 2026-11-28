import type { PageContextServer } from "vike/types";
import { listPublicProjects } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildCategoryListingSeo, buildMeta } from "../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const search = pageContext.urlParsed.search ?? {};
  const category = search.category ?? "";
  const page = Math.max(1, Number.parseInt(search.page ?? "1", 10) || 1);

  const result = await listPublicProjects({ category, page, limit: 10 });

  const hasSearchOrFilterParams = page > 1;
  const seoInfo = buildCategoryListingSeo({
    basePath: "/portfolio",
    categorySlug: result.activeCategory?.slug ?? (category || null),
    categoryDescriptionPlain: result.activeCategory?.descriptionPlain ?? null,
    hasSearchOrFilterParams,
  });

  const title = result.activeCategory
    ? `${result.activeCategory.name} | ${t("nav.portfolio")} | ${result.settings.siteName}`
    : `${t("nav.portfolio")} | ${result.settings.siteName}`;
  const description =
    result.activeCategory?.descriptionPlain?.slice(0, 160) ||
    "Portofolio pemasangan batu alam pada hunian, vila, hotel, dan ruang komersial oleh Juanda Art Stone.";

  const meta = buildMeta({
    title,
    description,
    canonicalPath: seoInfo.canonicalPath,
    noindex: seoInfo.noindex,
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.portfolio"), path: "/portfolio" },
      ...(result.activeCategory
        ? [
            {
              name: result.activeCategory.name,
              path: `/portfolio?category=${result.activeCategory.slug}`,
            },
          ]
        : []),
    ]),
  ];

  return {
    settings: result.settings,
    categories: result.categories,
    activeCategory: result.activeCategory,
    items: result.items,
    pagination: result.meta,
    query: result.query,
    meta,
    jsonLd,
  };
}
