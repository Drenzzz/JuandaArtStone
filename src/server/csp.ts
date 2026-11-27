import type { MiddlewareHandler } from "hono";

// CSP publik (CF-006: api.cloudinary.com tidak dipakai di halaman publik; tanpa unsafe-inline script)
export const CSP_POLICY = [
  "default-src 'self'",
  "img-src 'self' https://res.cloudinary.com https://picsum.photos https://fastly.picsum.photos data:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self' https://res.cloudinary.com",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

export function securityHeaders(options?: { includeCsp?: boolean }): Record<string, string> {
  const includeCsp = options?.includeCsp ?? true;
  return {
    ...(includeCsp ? { "Content-Security-Policy": CSP_POLICY } : {}),
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  };
}

export const securityHeadersMiddleware: MiddlewareHandler = async (c, next) => {
  await next();
  // CSP & HSTS aktif di production / preview build (05 §3), tidak di dev
  if (process.env.NODE_ENV !== "production") return;
  const pathname = new URL(c.req.url).pathname;
  const includeCsp = !pathname.startsWith("/admin");
  const headers = securityHeaders({ includeCsp });
  const resHeaders = new Headers(c.res.headers);
  for (const [key, value] of Object.entries(headers)) {
    if (!resHeaders.has(key)) {
      resHeaders.set(key, value);
    }
  }
  c.res = new Response(c.res.body, {
    status: c.res.status,
    statusText: c.res.statusText,
    headers: resHeaders,
  });
};

export function assertCSP(): void {
  if (!CSP_POLICY.includes("default-src 'self'")) throw new Error("CSP tidak memuat default-src 'self'");
  if (CSP_POLICY.includes("unsafe-inline") && CSP_POLICY.includes("script-src")) {
    throw new Error("CSP script tidak boleh unsafe-inline");
  }
}
assertCSP();
