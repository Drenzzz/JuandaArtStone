import { describe, expect, test } from "bun:test";
import { isMutation, requiresCsrf, csrfTokenFromRequest } from "./csrf";
import { can, requirePermission } from "./permissions";

describe("csrf logic", () => {
  test("GET bebas, mutasi wajib", () => {
    expect(isMutation("GET")).toBe(false);
    expect(isMutation("POST")).toBe(true);
  });
  test("/api/auth dikecualikan", () => {
    expect(requiresCsrf("/api/auth/sign-in/email", "POST")).toBe(false);
    expect(requiresCsrf("/api/products", "POST")).toBe(true);
    expect(requiresCsrf("/api/products", "GET")).toBe(false);
  });
  test("baca cookie token", () => {
    expect(csrfTokenFromRequest(new Request("http://x/", { headers: { cookie: "csrf_token=abc; other=1" } }))).toBe("abc");
    expect(csrfTokenFromRequest(new Request("http://x/"))).toBeNull();
  });
});

describe("permissions RBAC", () => {
  test("user:manage hanya ADMIN", () => {
    expect(can("user:manage", "ADMIN")).toBe(true);
    expect(can("user:manage", "STAF")).toBe(false);
    expect(can("user:manage", null)).toBe(false);
  });
  test("requirePermission 403 untuk STAF user:manage", () => {
    const r = requirePermission("user:manage", "STAF");
    expect(r?.status).toBe(403);
    expect(requirePermission("user:manage", "ADMIN")).toBeNull();
  });
});
