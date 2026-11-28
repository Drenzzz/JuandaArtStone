import { and, eq, isNull } from "drizzle-orm";
import type { Hono } from "hono";
import { dbPostgres } from "../database/drizzle/db";
import {
  articleCategories,
  articles,
  categories,
  portfolioCategories,
  products,
  projects,
} from "../database/drizzle/schema/products";
import { xmlEscape } from "../lib/seo";

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
}

function getSiteUrl(): string {
  return (process.env.SITE_URL ?? "https://juandaartstone.com").replace(/\/$/, "");
}

function countWords(text: string | null | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function renderSitemapXml(urls: SitemapUrl[]): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url><loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `<lastmod>${xmlEscape(u.lastmod)}</lastmod>` : ""}</url>`,
    ),
    "</urlset>",
  ];
  return lines.join("\n");
}

export function buildSitemapEntries(
  baseUrl: string,
  data: {
    products: Array<{ slug: string; updatedAt: Date | null }>;
    articles: Array<{ slug: string; updatedAt: Date | null }>;
    projects: Array<{ slug: string; updatedAt: Date | null }>;
    productCategories?: Array<{ slug: string; descriptionPlain: string | null; updatedAt: Date | null }>;
    articleCategories?: Array<{ slug: string; descriptionPlain: string | null; updatedAt: Date | null }>;
    portfolioCategories?: Array<{ slug: string; descriptionPlain: string | null; updatedAt: Date | null }>;
  },
): SitemapUrl[] {
  const base = baseUrl.replace(/\/$/, "");
  const urls: SitemapUrl[] = [
    { loc: `${base}/` },
    { loc: `${base}/catalog` },
    { loc: `${base}/articles` },
    { loc: `${base}/portfolio` },
    { loc: `${base}/about` },
    { loc: `${base}/contact` },
    // { loc: `${base}/privacy` },
  ];

  for (const p of data.products) {
    urls.push({ loc: `${base}/catalog/${p.slug}`, lastmod: p.updatedAt?.toISOString() });
  }
  for (const a of data.articles) {
    urls.push({ loc: `${base}/articles/${a.slug}`, lastmod: a.updatedAt?.toISOString() });
  }
  for (const pj of data.projects) {
    urls.push({ loc: `${base}/portfolio/${pj.slug}`, lastmod: pj.updatedAt?.toISOString() });
  }

  // Kategori hanya indexable & masuk sitemap bila deskripsi >= 100 kata (D-33, 06 §2)
  for (const c of data.productCategories ?? []) {
    if (countWords(c.descriptionPlain) >= 100) {
      urls.push({ loc: `${base}/catalog?category=${c.slug}`, lastmod: c.updatedAt?.toISOString() });
    }
  }
  for (const c of data.articleCategories ?? []) {
    if (countWords(c.descriptionPlain) >= 100) {
      urls.push({ loc: `${base}/articles?category=${c.slug}`, lastmod: c.updatedAt?.toISOString() });
    }
  }
  for (const c of data.portfolioCategories ?? []) {
    if (countWords(c.descriptionPlain) >= 100) {
      urls.push({ loc: `${base}/portfolio?category=${c.slug}`, lastmod: c.updatedAt?.toISOString() });
    }
  }

  return urls;
}

export function registerSeoRoutes(app: Hono): void {
  app.get("/robots.txt", (c) => {
    const base = getSiteUrl();
    const body = [
      "User-agent: *",
      "Disallow: /admin",
      "Disallow: /api",
      `Sitemap: ${base}/sitemap.xml`,
      "",
    ].join("\n");
    return c.text(body, 200, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    });
  });

  app.get("/sitemap.xml", async () => {
    const base = getSiteUrl();
    let entries = buildSitemapEntries(base, { products: [], articles: [], projects: [] });
    try {
      const db = dbPostgres();
      const [pr, ar, pj, pCats, aCats, portCats] = await Promise.all([
        db
          .select({ slug: products.slug, updatedAt: products.updatedAt })
          .from(products)
          .where(and(eq(products.status, "published"), isNull(products.deletedAt)))
          .limit(1000),
        db
          .select({ slug: articles.slug, updatedAt: articles.updatedAt })
          .from(articles)
          .where(and(eq(articles.status, "published"), isNull(articles.deletedAt)))
          .limit(1000),
        db
          .select({ slug: projects.slug, updatedAt: projects.updatedAt })
          .from(projects)
          .where(and(eq(projects.status, "published"), isNull(projects.deletedAt)))
          .limit(1000),
        db
          .select({
            slug: categories.slug,
            descriptionPlain: categories.descriptionPlain,
            updatedAt: categories.updatedAt,
          })
          .from(categories)
          .where(and(eq(categories.isActive, true), isNull(categories.deletedAt))),
        db
          .select({
            slug: articleCategories.slug,
            descriptionPlain: articleCategories.descriptionPlain,
            updatedAt: articleCategories.updatedAt,
          })
          .from(articleCategories)
          .where(and(eq(articleCategories.isActive, true), isNull(articleCategories.deletedAt))),
        db
          .select({
            slug: portfolioCategories.slug,
            descriptionPlain: portfolioCategories.descriptionPlain,
            updatedAt: portfolioCategories.updatedAt,
          })
          .from(portfolioCategories)
          .where(and(eq(portfolioCategories.isActive, true), isNull(portfolioCategories.deletedAt))),
      ]);
      entries = buildSitemapEntries(base, {
        products: pr,
        articles: ar,
        projects: pj,
        productCategories: pCats,
        articleCategories: aCats,
        portfolioCategories: portCats,
      });
    } catch {
      // Fallback ke URL statis jika DB sementara tak terjangkau
    }

    return new Response(renderSitemapXml(entries), {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  });
}
