import { render } from "vike/abort";
import type { PageContextServer } from "vike/types";
import { getPublicProjectBySlug } from "../../../database/drizzle/queries/public";
import { ogImageUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { breadcrumbJsonLd, buildMeta } from "../../../lib/seo";

export async function data(pageContext: PageContextServer) {
  const slug = pageContext.routeParams.slug;
  if (!slug) {
    throw render(404);
  }

  const result = await getPublicProjectBySlug(slug);
  if (!result.project) {
    throw render(404);
  }

  const p = result.project;
  const canonicalPath = `/portfolio/${p.slug}`;
  const primary = p.gallery[0];

  const meta = buildMeta({
    title: p.seoTitle || `${p.title} — ${result.settings.siteName}`,
    description: p.seoDescription || p.descriptionPlain?.slice(0, 160) || p.title,
    canonicalPath,
    ogImage: ogImageUrl(primary),
  });

  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.portfolio"), path: "/portfolio" },
      { name: p.category.name, path: `/portfolio?category=${p.category.slug}` },
      { name: p.title, path: canonicalPath },
    ]),
  ];

  return {
    settings: result.settings,
    project: p,
    relatedProjects: result.relatedProjects,
    meta,
    jsonLd,
  };
}
