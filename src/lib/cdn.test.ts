import { describe, expect, test } from "bun:test";
import { mediaSrcSet, mediaUrl, ogImageUrl } from "./cdn";

describe("cdn helper (TEST-008)", () => {
  test("cloudinary URL menghasilkan format f_auto,q_auto,c_limit,w_*", () => {
    process.env.CLOUDINARY_CLOUD_NAME = "juanda-cloud";
    const asset = {
      provider: "cloudinary" as const,
      publicId: "juanda/andesit",
      version: 1730000000,
      format: "webp",
    };
    expect(mediaUrl(asset, 400)).toBe(
      "https://res.cloudinary.com/juanda-cloud/image/upload/f_auto,q_auto,c_limit,w_400/v1730000000/juanda/andesit.webp",
    );
    const srcset = mediaSrcSet(asset);
    expect(srcset).toContain("400w");
    expect(srcset).toContain("800w");
    expect(srcset).toContain("1600w");
    expect(ogImageUrl(asset)).toContain("w_1200,h_630,c_fill");
  });

  test("local dan picsum URL diteruskan langsung tanpa transformasi", () => {
    const picsum = { provider: "local" as const, publicId: "https://picsum.photos/seed/a/1200/900" };
    expect(mediaUrl(picsum, 800)).toBe("https://picsum.photos/seed/a/1200/900");
    expect(mediaSrcSet(picsum)).toBeUndefined();

    const local = { provider: "local" as const, publicId: "fixtures/batu.jpg" };
    expect(mediaUrl(local, 400)).toBe("/fixtures/batu.jpg");
  });

  test("asset.cloudName dipakai saat process.env kosong (client hydration)", () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    const asset = {
      provider: "cloudinary" as const,
      publicId: "juanda/marmer",
      cloudName: "juanda-client-cloud",
      version: 1730000001,
      format: "webp",
    };
    expect(mediaUrl(asset, 800)).toBe(
      "https://res.cloudinary.com/juanda-client-cloud/image/upload/f_auto,q_auto,c_limit,w_800/v1730000001/juanda/marmer.webp",
    );
  });
});
