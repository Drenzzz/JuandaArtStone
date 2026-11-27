import { describe, expect, test } from "bun:test";
import { CSP_POLICY, securityHeaders } from "./csp";

describe("CSP & headers", () => {
  test("default-src self, script tanpa unsafe-inline", () => {
    expect(CSP_POLICY).toContain("default-src 'self'");
    expect(CSP_POLICY).not.toContain("script-src 'unsafe-inline'");
  });
  test("X-Frame-Options DENY + HSTS", () => {
    const h = securityHeaders();
    expect(h["X-Frame-Options"]).toBe("DENY");
    expect(h["Strict-Transport-Security"]).toContain("max-age=31536000");
  });
});
