import { describe, expect, test } from "bun:test";
import { sanitizeHtml, htmlToPlain, derivePlain, readingMinutes } from "./html";

describe("html sanitizer", () => {
  test("XSS <script> dibersihkan", () => {
    const out = sanitizeHtml("<p>Halo</p><script>alert(1)</script>");
    expect(out).not.toContain("<script>");
    expect(out).toContain("Halo");
  });
  test("svg dibuang", () => {
    expect(sanitizeHtml("<svg onload=alert(1)></svg>")).not.toContain("<svg");
  });
  test("htmlToPlain strip tag", () => {
    expect(htmlToPlain("<p>Halo <strong>dunia</strong></p>")).toContain("Halo");
  });
  test("derivePlain max 160", () => {
    const plain = derivePlain(`<p>${"x".repeat(200)}</p>`, 160);
    expect(plain!.length).toBeLessThanOrEqual(160);
  });
  test("readingMinutes ceil(words/200)", () => {
    expect(readingMinutes("kata ".repeat(400))).toBe(2);
    expect(readingMinutes("")).toBe(1);
  });
});
