import { render } from "vike/abort";
import type { PageContextServer } from "vike/types";
import { getPublicProductBySlug } from "../../../database/drizzle/queries/public";
import { ogImageUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { breadcrumbJsonLd, buildMeta, getSiteUrl } from "../../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const slug = pageContext.routeParams.slug;
  if (!slug) {
    throw render(404);
  }

  const result = await getPublicProductBySlug(slug);
  if (!result.product) {
    throw render(404);
  }

  const p = result.product;
  const canonicalPath = `/catalog/${p.slug}`;
  const absoluteUrl = `${getSiteUrl()}${canonicalPath}`;
  const primary = p.gallery[0];

  const meta = buildMeta({
    title: p.seoTitle || `${p.name} — ${result.settings.siteName}`,
    description:
      p.seoDescription ||
      p.shortDescriptionPlain ||
      p.descriptionPlain?.slice(0, 160) ||
      p.name,
    canonicalPath,
    ogImage: ogImageUrl(primary),
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.catalog"), path: "/catalog" },
      ...(p.category
        ? [{ name: p.category.name, path: `/catalog?category=${p.category.slug}` }]
        : []),
      { name: p.name, path: canonicalPath },
    ]),
  ];

  return {
    settings: result.settings,
    product: p,
    absoluteUrl,
    relatedProducts: result.relatedProducts ?? [],
    relatedArticles: result.relatedArticles ?? [],
    relatedProjects: result.relatedProjects ?? [],
    meta,
    jsonLd,
  };
}
