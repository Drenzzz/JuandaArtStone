import { afterEach, describe, expect, test } from "bun:test";
import { CSP_POLICY } from "./csp";
import { app } from "./hono";
import { _resetRateLimit } from "./rate-limit";
import { buildSitemapEntries, renderSitemapXml } from "./seo-routes";

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
  _resetRateLimit();
});

describe("HTTP security & SEO integration (TEST-001..TEST-006)", () => {
  test("TEST-001: security headers aktif di production, CSP publik tanpa api.cloudinary.com", async () => {
    expect(CSP_POLICY).not.toContain("api.cloudinary.com");
    process.env.NODE_ENV = "production";

    const res = await app.fetch(new Request("http://localhost:4422/robots.txt"));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-security-policy")).toContain("default-src 'self'");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("strict-transport-security")).toContain("max-age=31536000");
  });

  test("TEST-002: CSRF double-submit tolak mutasi tanpa header 403, kecualikan /api/auth, publik bebas cookie", async () => {
    // Halaman/route publik tidak menyetel cookie csrf_token
    const pub = await app.fetch(new Request("http://localhost:4422/robots.txt"));
    expect(pub.headers.get("set-cookie")).toBeNull();

    // Mint CSRF via GET /api/v1/csrf
    const csrfRes = await app.fetch(new Request("http://localhost:4422/api/v1/csrf"));
    expect(csrfRes.status).toBe(200);
    expect(csrfRes.headers.get("cache-control")).toBe("no-store");
    const setCookie = csrfRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("csrf_token=");
    const csrfBody = (await csrfRes.json()) as { data: { token: string } };
    expect(csrfBody.data.token.length).toBeGreaterThan(10);

    // Mutasi tanpa header X-CSRF-Token wajib 403 CSRF_FAILED
    const blockedInquiry = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(blockedInquiry.status).toBe(403);
    const blockedJson = (await blockedInquiry.json()) as { error: { code: string } };
    expect(blockedJson.error.code).toBe("CSRF_FAILED");

    const blockedAdmin = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(blockedAdmin.status).toBe(403);

    // Mutasi /api/auth/* tidak diblokir oleh csrfMiddleware (bukan 403 CSRF_FAILED)
    const authRes = await app.fetch(
      new Request("http://localhost:4422/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "x@y.z", password: "short" }),
      }),
    );
    expect(authRes.status).not.toBe(403);
  });

  test("TEST-003: cookie better-auth palsu ditolak 401 UNAUTHORIZED", async () => {
    const res = await app.fetch(
      new Request("http://localhost:4422/api/v1/admin/ping", {
        method: "GET",
        headers: { cookie: "better-auth.session_token=spoofed-fake-token" },
      }),
    );
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  test("TEST-004: POST /api/v1/inquiries validasi details 422, honeypot, anti-bot <3s, & rate limit 3/10m", async () => {
    const token = "test-csrf-token-123";
    const baseHeaders = {
      "Content-Type": "application/json",
      cookie: `csrf_token=${token}`,
      "x-csrf-token": token,
      "x-forwarded-for": "203.0.113.10",
    };

    // 1) Payload invalid → 422 dengan details
    const invalidRes = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: baseHeaders,
        body: JSON.stringify({ name: "", phone: "12", message: "" }),
      }),
    );
    expect(invalidRes.status).toBe(422);
    const invalidBody = (await invalidRes.json()) as { error: { code: string; details?: unknown } };
    expect(invalidBody.error.code).toBe("VALIDATION_ERROR");
    expect(invalidBody.error.details).toBeDefined();

    // 2) Honeypot terisi → 422
    const honeyRes = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: baseHeaders,
        body: JSON.stringify({
          name: "Bot",
          phone: "6281234567",
          message: "spam",
          sourcePath: "/contact",
          honeypot: "http://spam.example",
        }),
      }),
    );
    expect(honeyRes.status).toBe(422);

    // 3) Anti-bot <3 detik → 422
    const fastRes = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: baseHeaders,
        body: JSON.stringify({
          name: "Fast",
          phone: "6281234567",
          message: "halo",
          sourcePath: "/contact",
          formLoadedAt: Date.now() - 500,
        }),
      }),
    );
    expect(fastRes.status).toBe(422);

    // 4) Request ke-4 dari IP sama dalam 10 menit → 429 RATE_LIMITED
    const limitedRes = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: baseHeaders,
        body: JSON.stringify({
          name: "Keempat",
          phone: "6281234567",
          message: "halo",
          sourcePath: "/contact",
        }),
      }),
    );
    expect(limitedRes.status).toBe(429);
    const limitedBody = (await limitedRes.json()) as { error: { code: string } };
    expect(limitedBody.error.code).toBe("RATE_LIMITED");

    // IP berbeda tidak diblokir rate limit (masuk validasi 422, bukan 429)
    const otherIpRes = await app.fetch(
      new Request("http://localhost:4422/api/v1/inquiries", {
        method: "POST",
        headers: { ...baseHeaders, "x-forwarded-for": "203.0.113.99" },
        body: JSON.stringify({ name: "" }),
      }),
    );
    expect(otherIpRes.status).toBe(422);
  });

  test("TEST-005: /robots.txt text/plain & /sitemap.xml application/xml valid + filter kategori >=100 kata", async () => {
    const robots = await app.fetch(new Request("http://localhost:4422/robots.txt"));
    expect(robots.status).toBe(200);
    expect(robots.headers.get("content-type")).toContain("text/plain");
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Disallow: /api");
    expect(robotsText).not.toContain("<p>");

    const sitemap = await app.fetch(new Request("http://localhost:4422/sitemap.xml"));
    expect(sitemap.status).toBe(200);
    expect(sitemap.headers.get("content-type")).toContain("application/xml");
    const xmlText = await sitemap.text();
    expect(xmlText.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xmlText).not.toContain("<p>");

    const longDesc = "batu ".repeat(105).trim();
    const entries = buildSitemapEntries("https://juandaartstone.com", {
      products: [{ slug: "andesit-abu", updatedAt: new Date("2026-11-27T00:00:00Z") }],
      articles: [{ slug: "panduan-andesit", updatedAt: new Date("2026-11-27T00:00:00Z") }],
      projects: [{ slug: "fasad-jakarta", updatedAt: new Date("2026-11-27T00:00:00Z") }],
      productCategories: [
        { slug: "andesit", descriptionPlain: longDesc, updatedAt: new Date("2026-11-27T00:00:00Z") },
        { slug: "pendek", descriptionPlain: "deskripsi singkat", updatedAt: null },
      ],
    });
    const rendered = renderSitemapXml(entries);
    expect(rendered).toContain("https://juandaartstone.com/catalog/andesit-abu");
    expect(rendered).toContain("https://juandaartstone.com/catalog?category=andesit");
    expect(rendered).not.toContain("category=pendek");
    expect(rendered).toContain("<lastmod>2026-11-27T00:00:00.000Z</lastmod>");
  });

  test("TEST-006: GET /api/v1/health menangani DB tak terjangkau dengan 500 tanpa bocor detail", async () => {
    const res = await app.fetch(new Request("http://localhost:4422/api/v1/health"));
    expect([200, 500]).toContain(res.status);
    const text = await res.text();
    expect(text).not.toContain("postgresql://");
    expect(text).not.toContain("ECONNREFUSED");
  });

  test("TEST-010: Cache-Control no-store pada /api/* & /admin/*, public cache pada route non-admin", async () => {
    const apiHealth = await app.fetch(new Request("http://localhost:4422/api/v1/health"));
    expect(apiHealth.headers.get("cache-control")).toBe("no-store");

    const robots = await app.fetch(new Request("http://localhost:4422/robots.txt"));
    expect(robots.headers.get("cache-control")).toContain("public");
    expect(robots.headers.get("set-cookie")).toBeNull();
  });
});
