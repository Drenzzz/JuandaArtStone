import { describe, expect, it } from "bun:test";
import { articleJsonLd, buildCategoryListingSeo } from "../lib/seo";
import { MAX_MEDIA_BYTES, mediaCreateSchema } from "../lib/validations/media.schema";
import { signCloudinaryParams } from "./cloudinary-sign";
import { app } from "./hono";

describe("Phase 7-9 Admin API & Public SEO Verification", () => {
  // TEST-012: Unauthenticated /api/v1/admin/* must return 401
  it("TEST-012: rejects unauthenticated admin API requests with 401", async () => {
    const endpoints = [
      "/api/v1/admin/ping",
      "/api/v1/admin/me",
      "/api/v1/admin/stats",
      "/api/v1/admin/products",
      "/api/v1/admin/articles",
      "/api/v1/admin/projects",
    ];

    for (const path of endpoints) {
      const res = await app.fetch(new Request(`http://localhost:4422${path}`));
      expect(res.status).toBe(401);
    }
  });

  // TEST-013: Cross-origin mutations are blocked with 403 by CSRF middleware
  it("TEST-013: rejects forged cross-origin POST to admin endpoints with 403", async () => {
    const res = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ name: "Test" }),
      }),
    );
    expect(res.status).toBe(403);
  });

  // TEST-014: Canonical & noindex rules for /articles and /portfolio + Article JSON-LD
  it("TEST-014: builds canonical category URLs and Article JSON-LD accurately", () => {
    const richDescription = Array.from({ length: 105 }, () => "andesit").join(" ");

    const articlesCat = buildCategoryListingSeo({
      basePath: "/articles",
      categorySlug: "tips-pemasangan",
      categoryDescriptionPlain: richDescription,
      hasSearchOrFilterParams: false,
    });
    expect(articlesCat.canonicalPath).toBe("/articles?category=tips-pemasangan");
    expect(articlesCat.noindex).toBe(false);
    expect(articlesCat.indexableCategory).toBe(true);

    const articlesThin = buildCategoryListingSeo({
      basePath: "/articles",
      categorySlug: "tips-pemasangan",
      categoryDescriptionPlain: "Deskripsi singkat",
      hasSearchOrFilterParams: false,
    });
    expect(articlesThin.canonicalPath).toBe("/articles");
    expect(articlesThin.noindex).toBe(true);

    const articlesSearch = buildCategoryListingSeo({
      basePath: "/articles",
      categorySlug: "tips-pemasangan",
      categoryDescriptionPlain: richDescription,
      hasSearchOrFilterParams: true,
    });
    expect(articlesSearch.canonicalPath).toBe("/articles");
    expect(articlesSearch.noindex).toBe(true);

    const portfolioCat = buildCategoryListingSeo({
      basePath: "/portfolio",
      categorySlug: "fasad-villa",
      categoryDescriptionPlain: richDescription,
      hasSearchOrFilterParams: false,
    });
    expect(portfolioCat.canonicalPath).toBe("/portfolio?category=fasad-villa");
    expect(portfolioCat.noindex).toBe(false);

    const json = JSON.parse(
      articleJsonLd({
        title: "Panduan Batu Andesit",
        description: "Cara memilih batu andesit untuk fasad.",
        path: "/articles/panduan-batu-andesit",
        publisherName: "Juanda Art Stone",
        publishedAt: "2026-11-27T00:00:00.000Z",
      }),
    ) as Record<string, unknown>;
    expect(json["@type"]).toBe("Article");
    expect(json.headline).toBe("Panduan Batu Andesit");
  });

  // TEST-015: Cloudinary SHA-1 signing & media schema bounds
  it("TEST-015: signs Cloudinary params deterministically and enforces 10MB max", () => {
    const sig1 = signCloudinaryParams(
      { folder: "juanda/products", timestamp: 1700000000 },
      "test-secret",
    );
    const sig2 = signCloudinaryParams(
      { timestamp: 1700000000, folder: "juanda/products" },
      "test-secret",
    );
    expect(sig1).toBe(sig2);
    expect(sig1).toHaveLength(40);

    const tooBig = mediaCreateSchema.safeParse({
      publicId: "juanda/products/sample",
      version: 1,
      format: "webp",
      width: 1200,
      height: 800,
      bytes: MAX_MEDIA_BYTES + 1,
    });
    expect(tooBig.success).toBe(false);
  });

  // TEST-016: Bulk endpoint enforces auth (401) and CSRF (403)
  it("TEST-016: protects bulk content endpoint with 401 auth and 403 CSRF", async () => {
    const unauthWithCsrf = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/products/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: "csrf_token=test-csrf-token",
          "X-CSRF-Token": "test-csrf-token",
        },
        body: JSON.stringify({ ids: ["id-1"], action: "publish" }),
      }),
    );
    expect(unauthWithCsrf.status).toBe(401);

    const forged = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/products/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ ids: ["id-1"], action: "publish" }),
      }),
    );
    expect(forged.status).toBe(403);
  });

  // TEST-017: Article bulk endpoint enforces 401 auth and 403 CSRF
  it("TEST-017: protects article bulk endpoint with 401 auth and 403 CSRF", async () => {
    const unauthWithCsrf = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/articles/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: "csrf_token=test-csrf-token",
          "X-CSRF-Token": "test-csrf-token",
        },
        body: JSON.stringify({ ids: ["art-1"], action: "trash" }),
      }),
    );
    expect(unauthWithCsrf.status).toBe(401);

    const forged = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/articles/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ ids: ["art-1"], action: "trash" }),
      }),
    );
    expect(forged.status).toBe(403);
  });

  // TEST-018: Portfolio bulk endpoint enforces 401 auth and 403 CSRF
  it("TEST-018: protects portfolio bulk endpoint with 401 auth and 403 CSRF", async () => {
    const unauthWithCsrf = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/projects/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: "csrf_token=test-csrf-token",
          "X-CSRF-Token": "test-csrf-token",
        },
        body: JSON.stringify({ ids: ["proj-1"], action: "trash" }),
      }),
    );
    expect(unauthWithCsrf.status).toBe(401);

    const forged = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/projects/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ ids: ["proj-1"], action: "trash" }),
      }),
    );
    expect(forged.status).toBe(403);
  });

  // TEST-019: Inquiries bulk endpoint enforces 401 auth and 403 CSRF
  it("TEST-019: protects inquiries bulk endpoint with 401 auth and 403 CSRF", async () => {
    const unauthWithCsrf = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/inquiries/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: "csrf_token=test-csrf-token",
          "X-CSRF-Token": "test-csrf-token",
        },
        body: JSON.stringify({ ids: ["inq-1"], action: "archived" }),
      }),
    );
    expect(unauthWithCsrf.status).toBe(401);

    const forged = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/inquiries/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ ids: ["inq-1"], action: "archived" }),
      }),
    );
    expect(forged.status).toBe(403);
  });
});
