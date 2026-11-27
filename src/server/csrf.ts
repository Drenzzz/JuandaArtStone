import type { MiddlewareHandler } from "hono";

// CSRF double-submit (D-44, 05 §3, CF-002):
// - Cookie csrf_token disetel hanya pada GET /admin/* dan GET /api/v1/csrf (halaman publik tetap cacheable).
// - Semua mutasi non-auth (/api/v1/admin/*, POST /api/v1/inquiries, /api/products*) wajib X-CSRF-Token = cookie.
// - /api/auth/* dikecualikan (ditangani Better Auth).

export function csrfTokenFromRequest(request: Request): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const m = /(?:^|;\s*)csrf_token=([^;]+)/.exec(cookie);
  return m ? decodeURIComponent(m[1]) : null;
}

export function isMutation(method: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase());
}

export function requiresCsrf(pathname: string, method: string): boolean {
  if (!isMutation(method)) return false;
  if (pathname.startsWith("/api/auth")) return false;
  return true;
}

export function csrfCookieHeader(
  token: string,
  isProd: boolean = process.env.NODE_ENV === "production",
): string {
  return `csrf_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax${isProd ? "; Secure" : ""}`;
}

export function newCsrfToken(): string {
  return crypto.randomUUID();
}

export const csrfMiddleware: MiddlewareHandler = async (c, next) => {
  const pathname = new URL(c.req.url).pathname;
  if (requiresCsrf(pathname, c.req.method)) {
    const cookieToken = csrfTokenFromRequest(c.req.raw);
    const headerToken = c.req.header("x-csrf-token");
    if (!cookieToken || !headerToken || cookieToken !== headerToken) {
      return c.json(
        { error: { code: "CSRF_FAILED", message: "CSRF token tidak valid" } },
        403,
      );
    }
  }

  await next();

  if (c.req.method === "GET" && pathname.startsWith("/admin") && !csrfTokenFromRequest(c.req.raw)) {
    const resHeaders = new Headers(c.res.headers);
    resHeaders.append("Set-Cookie", csrfCookieHeader(newCsrfToken()));
    c.res = new Response(c.res.body, {
      status: c.res.status,
      statusText: c.res.statusText,
      headers: resHeaders,
    });
  }
};
