import { enhance, type RuntimeAdapter, type UniversalHandler } from "@universal-middleware/core";
import { z } from "zod";
import { getAuth } from "./better-auth-handler";
import * as productQueries from "../database/drizzle/queries/products";

// Fase 3+: stub handler menunjuk skema batu alam. Kontrak penuh /api/v1/admin/* di Fase 8.
// Body tanpa price (FR-P06). Error 422 standar.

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

function unauthorized() {
  return Response.json({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }, { status: 401 });
}

async function requireUserId(request: Request, runtime: RuntimeAdapter): Promise<string | null> {
  const session = await getAuth(runtime).api.getSession({ headers: request.headers });
  return session?.user?.id ?? null;
}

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
    if (!(await requireUserId(request, runtime))) return unauthorized();
    return Response.json({ data: await productQueries.listProducts() });
  },
  { name: "prhv:list-products", path: "/api/products", method: "GET", immutable: false },
);

export const createProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    if (!(await requireUserId(request, runtime))) return unauthorized();
    const parsed = createSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return Response.json({ error: { code: "VALIDATION_ERROR", message: "Data tidak valid" } }, { status: 422 });
    }
    const created = await productQueries.createProduct(parsed.data);
    return Response.json({ data: created }, { status: 201 });
  },
  { name: "prhv:create-product", path: "/api/products", method: "POST", immutable: false },
);

export const updateProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    if (!(await requireUserId(request, runtime))) return unauthorized();
    const parsed = updateSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return Response.json({ error: { code: "VALIDATION_ERROR", message: "Data tidak valid" } }, { status: 422 });
    }
    void productId(request);
    return Response.json({ error: { code: "INTERNAL_ERROR", message: "Belum diimplementasi" } }, { status: 404 });
  },
  { name: "prhv:update-product", path: "/api/products/:id", method: "PATCH", immutable: false },
);

export const deleteProductHandler: UniversalHandler = enhance(
  async (request, _context, runtime) => {
    if (!(await requireUserId(request, runtime))) return unauthorized();
    return new Response(null, { status: 204 });
  },
  { name: "prhv:delete-product", path: "/api/products/:id", method: "DELETE", immutable: false },
);
