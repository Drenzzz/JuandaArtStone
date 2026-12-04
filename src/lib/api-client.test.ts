import { describe, expect, it } from "bun:test";
import { ApiError, formatApiError } from "./api-client";

describe("formatApiError", () => {
  it("menampilkan detail field yang bermasalah pada ApiError 422", () => {
    const err = new ApiError(422, "VALIDATION_ERROR", "Data artikel tidak valid", {
      categoryId: ["Kategori wajib dipilih"],
    });
    expect(formatApiError(err)).toBe("Data artikel tidak valid (Kategori: Kategori wajib dipilih)");
  });

  it("mengembalikan message biasa jika tanpa details", () => {
    const err = new ApiError(409, "CONFLICT", "Slug sudah dipakai");
    expect(formatApiError(err)).toBe("Slug sudah dipakai");
    expect(formatApiError(new Error("Network error"))).toBe("Network error");
  });
});
