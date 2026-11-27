import { describe, expect, test } from "bun:test";
import {
  buildGeneralWhatsappMessage,
  buildProductWhatsappMessage,
  buildWhatsappUrl,
  isValidWhatsappNumber,
  normalizeWhatsappNumber,
} from "./whatsapp";

describe("whatsapp helper (TEST-007)", () => {
  test("normalisasi 08xx ke 628xx dan buang tanda baca", () => {
    expect(normalizeWhatsappNumber("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsappNumber("+62 812 3456 7890")).toBe("6281234567890");
    expect(isValidWhatsappNumber("08123456789")).toBe(true);
    expect(isValidWhatsappNumber("123")).toBe(false);
  });

  test("buildWhatsappUrl kembalikan null jika nomor invalid", () => {
    expect(buildWhatsappUrl("", "halo")).toBeNull();
    expect(buildWhatsappUrl("0812", "halo")).toBeNull();
    const url = buildWhatsappUrl("081234567890", buildGeneralWhatsappMessage());
    expect(url).toStartWith("https://wa.me/6281234567890?text=");
  });

  test("pesan produk memuat nama produk dan URL absolut", () => {
    const msg = buildProductWhatsappMessage("Andesit Abu Bakar", "https://juandaartstone.com/catalog/andesit-abu-bakar");
    expect(msg).toContain("Andesit Abu Bakar");
    expect(msg).toContain("https://juandaartstone.com/catalog/andesit-abu-bakar");
  });
});
