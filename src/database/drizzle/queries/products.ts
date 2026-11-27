import { desc } from "drizzle-orm";
import { dbPostgres } from "../db";
import { products } from "../schema/products";

const db = dbPostgres();

export async function listProducts() {
  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function createProduct(input: {
  categoryId: string;
  name: string;
  slug: string;
  shortDescriptionHtml?: string;
  shortDescriptionPlain?: string;
  descriptionHtml?: string;
  descriptionPlain?: string;
  status?: "draft" | "published";
}) {
  const [row] = await db
    .insert(products)
    .values({
      categoryId: input.categoryId,
      name: input.name,
      slug: input.slug,
      shortDescriptionHtml: input.shortDescriptionHtml ?? null,
      shortDescriptionPlain: input.shortDescriptionPlain ?? null,
      descriptionHtml: input.descriptionHtml ?? null,
      descriptionPlain: input.descriptionPlain ?? null,
      status: input.status ?? "draft",
    })
    .returning();
  return row;
}

export async function updateProduct(
  _id: string,
  _input: Partial<{ name: string; slug: string }>,
): Promise<undefined> {
  return undefined;
}

export async function deleteProduct(_id: string): Promise<void> {}
