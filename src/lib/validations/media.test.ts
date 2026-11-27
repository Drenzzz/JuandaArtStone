import { describe, expect, test } from "bun:test";
import { signCloudinaryParams } from "../../server/cloudinary-sign";
import { MAX_MEDIA_BYTES, mediaCreateSchema } from "./media.schema";

describe("media & cloudinary signature (TEST-011)", () => {
  test("menghasilkan signature SHA-1 deterministik sesuai urutan parameter", () => {
    const sig1 = signCloudinaryParams(
      { timestamp: 1700000000, folder: "juanda", allowed_formats: "jpg,png,webp" },
      "secret123",
    );
    const sig2 = signCloudinaryParams(
      { allowed_formats: "jpg,png,webp", folder: "juanda", timestamp: 1700000000 },
      "secret123",
    );
    expect(sig1).toBe(sig2);
    expect(sig1).toHaveLength(40);
  });

  test("menolak SVG dan file melebihi 8 MB pada metadata media", () => {
    const svg = mediaCreateSchema.safeParse({
      publicId: "juanda/xss",
      version: 1,
      format: "svg",
      width: 100,
      height: 100,
      bytes: 1000,
    });
    expect(svg.success).toBe(false);

    const tooBig = mediaCreateSchema.safeParse({
      publicId: "juanda/big",
      version: 1,
      format: "webp",
      width: 2000,
      height: 2000,
      bytes: MAX_MEDIA_BYTES + 1,
    });
    expect(tooBig.success).toBe(false);

    const ok = mediaCreateSchema.safeParse({
      publicId: "juanda/andesit",
      version: 1730000000,
      format: "webp",
      width: 1600,
      height: 1200,
      bytes: 245000,
    });
    expect(ok.success).toBe(true);
  });
});
