import { describe, expect, test } from "bun:test";
import { buildMeta, xmlEscape } from "./seo";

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
});
