import { describe, expect, test } from "bun:test";
import { productCreateSchema, productStatusSchema } from "./products.schema";
import { inquiryCreateSchema } from "./inquiries.schema";
import { categoryCreateSchema } from "./categories.schema";
import { settingsUpdateSchema } from "./settings.schema";

const uuid = "00000000-0000-4000-8000-000000000001";

describe("products.schema", () => {
  test("valid create passes", () => {
    const r = productCreateSchema.safeParse({
      categoryId: uuid,
      name: "Andesit Abu Bakar",
      slug: "andesit-abu-bakar",
      shortDescriptionHtml: "<p>ringkas</p>",
      descriptionHtml: "<p>panjang</p>",
    });
    expect(r.success).toBe(true);
  });
  test("slug uppercase fails", () => {
    const r = productCreateSchema.safeParse({
      categoryId: uuid,
      name: "X",
      slug: "UPPER",
      shortDescriptionHtml: "a",
      descriptionHtml: "b",
    });
    expect(r.success).toBe(false);
  });
  test("status action restore allowed", () => {
    expect(productStatusSchema.safeParse({ action: "restore" }).success).toBe(true);
    expect(productStatusSchema.safeParse({ status: "published" }).success).toBe(true);
  });
});

describe("inquiries.schema", () => {
  test("message >2000 fails", () => {
    const r = inquiryCreateSchema.safeParse({
      name: "A", phone: "628123", message: "x".repeat(2001), sourcePath: "/catalog/a",
    });
    expect(r.success).toBe(false);
  });
  test("valid inquiry passes", () => {
    const r = inquiryCreateSchema.safeParse({
      name: "A", phone: "628123", message: "tanya produk", sourcePath: "/catalog/a",
    });
    expect(r.success).toBe(true);
  });
});

describe("other schemas smoke", () => {
  test("category & settings", () => {
    expect(categoryCreateSchema.safeParse({ name: "Andesit", slug: "andesit" }).success).toBe(true);
    expect(settingsUpdateSchema.safeParse({ siteName: "J", businessName: "J", whatsappNumber: "628123" }).success).toBe(true);
  });
});
