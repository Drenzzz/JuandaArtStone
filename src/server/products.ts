import { enhance, type UniversalHandler } from "@universal-middleware/core";
import { z } from "zod";
import * as productQueries from "../database/drizzle/queries/products";
import { derivePlain, sanitizeHtml } from "../lib/html";
import { requireAuth } from "./permissions";

// Fase 3+: stub handler menunjuk skema batu alam. Kontrak penuh /api/v1/admin/* di Fase 8.
// Body tanpa price (FR-P06). Error 422 standar + sanitasi HTML & turunan plain_text (FR-I16).

const createSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1),
  slug: z.string().min(1),
  shortDescriptionHtml: z.string().optional(),
  shortDescriptionPlain: z.string().optional(),
  descriptionHtml: z.string().optional(),
  descriptionPlain: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
});

const updateSchema = createSchema.partial();

function productId(request: Request): string {
  return new URL(request.url).pathname.split("/").pop() ?? "";
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export const listProductsHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    const auth = await requireAuth(request, runtime);
    if (auth instanceof Response) return auth;
    return Response.json({ data: await productQueries.listProducts() });
  },
  { name: "prhv:list-products", path: "/api/products", method: "GET", immutable: false },
);

export const createProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    const auth = await requireAuth(request, runtime);
    if (auth instanceof Response) return auth;
    const parsed = createSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 422 },
      );
    }
    const shortHtml = parsed.data.shortDescriptionHtml
      ? sanitizeHtml(parsed.data.shortDescriptionHtml)
      : undefined;
    const descHtml = parsed.data.descriptionHtml
      ? sanitizeHtml(parsed.data.descriptionHtml)
      : undefined;
    const created = await productQueries.createProduct({
      ...parsed.data,
      shortDescriptionHtml: shortHtml,
      shortDescriptionPlain: derivePlain(shortHtml, 160) ?? parsed.data.shortDescriptionPlain,
      descriptionHtml: descHtml,
      descriptionPlain: derivePlain(descHtml) ?? parsed.data.descriptionPlain,
    });
    return Response.json({ data: created }, { status: 201 });
  },
  { name: "prhv:create-product", path: "/api/products", method: "POST", immutable: false },
);

export const updateProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    const auth = await requireAuth(request, runtime);
    if (auth instanceof Response) return auth;
    const parsed = updateSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return Response.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Data tidak valid",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 422 },
      );
    }
    void productId(request);
    return Response.json({ error: { code: "NOT_FOUND", message: "Belum diimplementasi" } }, { status: 404 });
  },
  { name: "prhv:update-product", path: "/api/products/:id", method: "PATCH", immutable: false },
);

export const deleteProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    const auth = await requireAuth(request, runtime);
    if (auth instanceof Response) return auth;
    return new Response(null, { status: 204 });
  },
  { name: "prhv:delete-product", path: "/api/products/:id", method: "DELETE", immutable: false },
);
