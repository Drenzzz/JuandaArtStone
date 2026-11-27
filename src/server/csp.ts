import { enhance, type UniversalMiddleware } from "@universal-middleware/core";

export const CSP_POLICY = [
  "default-src 'self'",
  "img-src 'self' https://res.cloudinary.com https://picsum.photos https://fastly.picsum.photos data:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://res.cloudinary.com https://api.cloudinary.com",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

export function securityHeaders(): Record<string, string> {
  return {
    "Content-Security-Policy": CSP_POLICY,
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  };
}

export const cspMiddleware: UniversalMiddleware = enhance(
  async (request, context, _runtime) => {
    // CSP aktif hanya di production (05 §3). Dev dilewati.
    if (process.env.NODE_ENV === "production") {
      return { ...context, _securityHeaders: securityHeaders() } as never;
    }
    return context;
  },
  { name: "juanda:csp", immutable: false },
);

export function assertCSP(): void {
  if (!CSP_POLICY.includes("default-src 'self'")) throw new Error("CSP tidak memuat default-src 'self'");
  if (CSP_POLICY.includes("unsafe-inline") && CSP_POLICY.includes("script-src")) {
    throw new Error("CSP script tidak boleh unsafe-inline");
  }
}
assertCSP();
