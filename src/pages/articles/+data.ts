import type { PageContextServer } from "vike/types";
import { listPublicArticles } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildCategoryListingSeo, buildMeta } from "../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const search = pageContext.urlParsed.search ?? {};
  const q = search.q ?? "";
  const category = search.category ?? "";
  const page = Math.max(1, Number.parseInt(search.page ?? "1", 10) || 1);

  const result = await listPublicArticles({ q, category, page, limit: 10 });

  const hasSearchOrFilterParams = Boolean(q || page > 1);
  const seoInfo = buildCategoryListingSeo({
    basePath: "/articles",
    categorySlug: result.activeCategory?.slug ?? (category || null),
    categoryDescriptionPlain: result.activeCategory?.descriptionPlain ?? null,
    hasSearchOrFilterParams,
  });

  const title = result.activeCategory
    ? `${result.activeCategory.name} | ${t("nav.articles")} | ${result.settings.siteName}`
    : `${t("nav.articles")} | ${result.settings.siteName}`;
  const description =
    result.activeCategory?.descriptionPlain?.slice(0, 160) ||
    "Artikel, panduan pemasangan batu alam, dan wawasan material dari Juanda Art Stone.";

  const meta = buildMeta({
    title,
    description,
    canonicalPath: seoInfo.canonicalPath,
    noindex: seoInfo.noindex,
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.articles"), path: "/articles" },
      ...(result.activeCategory
        ? [
            {
              name: result.activeCategory.name,
              path: `/articles?category=${result.activeCategory.slug}`,
            },
          ]
        : []),
    ]),
  ];

  return {
    settings: result.settings,
    categories: result.categories,
    activeCategory: result.activeCategory,
    featuredArticle: result.featuredArticle,
    items: result.items,
    pagination: result.meta,
    query: result.query,
    meta,
    jsonLd,
  };
}
