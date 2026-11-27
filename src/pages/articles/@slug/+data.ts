import { render } from "vike/abort";
import type { PageContextServer } from "vike/types";
import { getPublicArticleBySlug } from "../../../database/drizzle/queries/public";
import { ogImageUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { articleJsonLd, breadcrumbJsonLd, buildMeta, getSiteUrl } from "../../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const slug = pageContext.routeParams.slug;
  if (!slug) {
    throw render(404);
  }

  const result = await getPublicArticleBySlug(slug);
  if (!result.article) {
    throw render(404);
  }

  const a = result.article;
  const canonicalPath = `/articles/${a.slug}`;
  const absoluteUrl = `${getSiteUrl()}${canonicalPath}`;
  const ogImg = ogImageUrl(a.cover);
  const description =
    a.seoDescription || a.excerptPlain || a.bodyPlain?.slice(0, 160) || a.title;

  const meta = buildMeta({
    title: a.seoTitle || `${a.title} — ${result.settings.siteName}`,
    description,
    canonicalPath,
    ogImage: ogImg,
  });

  const jsonLd = [
    articleJsonLd({
      title: a.title,
      description,
      path: canonicalPath,
      publisherName: result.settings.businessName || result.settings.siteName,
      publishedAt: a.publishedAt,
      updatedAt: a.updatedAt,
      imageUrl: ogImg,
    }),
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.articles"), path: "/articles" },
      { name: a.category.name, path: `/articles?category=${a.category.slug}` },
      { name: a.title, path: canonicalPath },
    ]),
  ];

  return {
    settings: result.settings,
    article: a,
    absoluteUrl,
    relatedArticles: result.relatedArticles,
    meta,
    jsonLd,
  };
}
