import { describe, expect, it } from "bun:test";
import { Hono } from "hono";
import { ADMIN_ONLY_PERMISSIONS, can, requirePermission, type Role } from "./permissions";
import { createAdminCategoriesRouter } from "./routes/admin/categories";
import { createAdminContentRouter } from "./routes/admin/content";
import { createAdminCoreRouter, type AdminEnv } from "./routes/admin/core";
import { createAdminInquiriesRouter } from "./routes/admin/inquiries";
import { createAdminMediaRouter } from "./routes/admin/media";
import { createAdminSettingsRouter } from "./routes/admin/settings";

function appAs(role: Role) {
  const app = new Hono<AdminEnv>();
  app.use("*", async (c, next) => {
    c.set("auth", { userId: "u-1", role });
    await next();
  });
  app.route("/settings", createAdminSettingsRouter());
  app.route("/inquiries", createAdminInquiriesRouter());
  app.route("/media", createAdminMediaRouter());
  app.route("/categories", createAdminCategoriesRouter());
  app.route("/", createAdminCoreRouter());
  app.route("/:kind", createAdminContentRouter());
  return app;
}

const ID = "00000000-0000-0000-0000-000000000001";

async function status(role: Role, method: string, path: string, body?: unknown) {
  const res = await appAs(role).request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json().catch(() => null)) as { error?: { code: string } } | null };
}

describe("RBAC permission matrix (GAP-01)", () => {
  it("can(): ADMIN-only permissions ditolak untuk STAF dan anonim", () => {
    for (const p of ADMIN_ONLY_PERMISSIONS) {
      expect(can(p, "ADMIN")).toBe(true);
      expect(can(p, "STAF")).toBe(false);
      expect(can(p, null)).toBe(false);
    }
  });

  it("can(): STAF boleh aksi konten biasa, anonim tidak", () => {
    expect(can("content:write", "STAF")).toBe(true);
    expect(can("content:write", null)).toBe(false);
  });

  it("requirePermission mengembalikan 403 FORBIDDEN atau null", async () => {
    const denied = requirePermission("settings:write", "STAF");
    expect(denied?.status).toBe(403);
    expect(((await denied?.json()) as { error: { code: string } }).error.code).toBe("FORBIDDEN");
    expect(requirePermission("settings:write", "ADMIN")).toBeNull();
  });

  const forbiddenForStaf: [string, string, string][] = [
    ["PATCH settings", "PATCH", "/settings"],
    ["DELETE media", "DELETE", `/media/${ID}`],
    ["DELETE force produk", "DELETE", `/products/${ID}?force=true`],
    ["DELETE force artikel", "DELETE", `/articles/${ID}?force=true`],
    ["DELETE force proyek", "DELETE", `/projects/${ID}?force=true`],
    ["DELETE force kategori", "DELETE", `/categories/products/${ID}?force=true`],
    ["GET users", "GET", "/users"],
    ["POST users", "POST", "/users"],
    ["PATCH users", "PATCH", `/users/${ID}`],
    ["DELETE users", "DELETE", `/users/${ID}`],
    ["POST settings test-email", "POST", "/settings/test-email"],
  ];

  for (const [label, method, path] of forbiddenForStaf) {
    it(`STAF ditolak 403 FORBIDDEN: ${label}`, async () => {
      const r = await status("STAF", method, path, method === "GET" || method === "DELETE" ? undefined : {});
      expect(r.status).toBe(403);
      expect(r.json?.error?.code).toBe("FORBIDDEN");
    });
  }

  it("ADMIN lolos guard izin untuk settings (validasi body gagal, bukan 403)", async () => {
    // Body tidak valid berhenti di validasi sebelum menyentuh DB.
    const r = await status("ADMIN", "PATCH", "/settings", { whatsappNumber: 123 });
    expect(r.status).not.toBe(403);
  });

  it("POST /inquiries/:id/reply-email menolak payload kosong dengan 422 VALIDATION_ERROR", async () => {
    const r = await status("STAF", "POST", `/inquiries/${ID}/reply-email`, {
      subject: "",
      message: "",
    });
    expect(r.status).toBe(422);
    expect(r.json?.error?.code).toBe("VALIDATION_ERROR");
  });
});
