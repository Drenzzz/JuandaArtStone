import { dbPostgres } from "../../database/drizzle/db";
import { products, articles, projects } from "../../database/drizzle/schema/products";
import { and, eq, isNull } from "drizzle-orm";

export async function data(): Promise<unknown> {
  const db = dbPostgres();
  const pr = await db
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(and(eq(products.status, "published"), isNull(products.deletedAt)))
    .limit(1000);
  const ar = await db
    .select({ slug: articles.slug, updatedAt: articles.updatedAt })
    .from(articles)
    .where(and(eq(articles.status, "published"), isNull(articles.deletedAt)))
    .limit(1000);
  const pj = await db
    .select({ slug: projects.slug, updatedAt: projects.updatedAt })
    .from(projects)
    .where(and(eq(projects.status, "published"), isNull(projects.deletedAt)))
    .limit(1000);
  return { products: pr, articles: ar, projects: pj };
}
