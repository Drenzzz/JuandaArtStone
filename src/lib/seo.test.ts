import { describe, expect, test } from "bun:test";
import {
  breadcrumbJsonLd,
  buildCategoryListingSeo,
  buildMeta,
  localBusinessJsonLd,
  xmlEscape,
} from "./seo";

describe("seo helper", () => {
  test("canonical absolut dari SITE_URL", () => {
    const m = buildMeta({ title: "X", description: "d", canonicalPath: "/catalog" });
    expect(m.canonical).toContain("/catalog");
    expect(m.canonical.startsWith("http")).toBe(true);
  });
  test("xmlEscape", () => {
    expect(xmlEscape("a<b>&c")).toBe("a&lt;b&gt;&amp;c");
  });
  test("noindex set", () => {
    const m = buildMeta({ title: "X", description: "d", canonicalPath: "/catalog?q=x", noindex: true });
    expect(m.robots).toContain("noindex");
  });

  test("TEST-009: canonical kategori >=100 kata indexable vs <100 kata noindex", () => {
    const longDesc = "batu ".repeat(102).trim();
    const indexable = buildCategoryListingSeo({
      basePath: "/catalog",
      categorySlug: "andesit",
      categoryDescriptionPlain: longDesc,
    });
    expect(indexable.noindex).toBe(false);
    expect(indexable.canonicalPath).toBe("/catalog?category=andesit");

    const thin = buildCategoryListingSeo({
      basePath: "/catalog",
      categorySlug: "andesit",
      categoryDescriptionPlain: "deskripsi singkat",
    });
    expect(thin.noindex).toBe(true);
    expect(thin.canonicalPath).toBe("/catalog");

    const lb = JSON.parse(localBusinessJsonLd({ name: "Juanda Art Stone", address: "Jakarta" }));
    expect(lb["@type"]).toBe("LocalBusiness");
    const bc = JSON.parse(breadcrumbJsonLd([{ name: "Beranda", path: "/" }]));
    expect(bc["@type"]).toBe("BreadcrumbList");
  });
});
