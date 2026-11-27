import { enhance, type UniversalMiddleware } from "@universal-middleware/core";

// CSRF double-submit (D-44, 05 §3).
// - csrfCookie: set cookie csrf_token (non-httpOnly) pada respons path mutasi.
// - csrfGuard: tolak mutasi tanpa header X-CSRF-Token yang sama dengan cookie (403 CSRF_FAILED).
// - /api/auth/* dikecualikan. Path mutasi: /admin/*, POST /api/v1/inquiries, /api/products* (legacy starter).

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

export const csrfGuard: UniversalMiddleware = enhance(
  async (request, context, _runtime) => {
    const url = new URL(request.url);
    if (requiresCsrf(url.pathname, request.method)) {
      const cookieToken = csrfTokenFromRequest(request);
      const headerToken = request.headers.get("x-csrf-token");
      if (!cookieToken || !headerToken || cookieToken !== headerToken) {
        return {
          ...context,
          csrfBlocked: new Response(
            JSON.stringify({ error: { code: "CSRF_FAILED", message: "CSRF token tidak valid" } }),
            { status: 403, headers: { "Content-Type": "application/json" } },
          ),
        } as never;
      }
    }
    return context;
  },
  { name: "juanda:csrf-guard", immutable: false },
);

export function csrfCookieHeader(token: string): string {
  return `csrf_token=${encodeURIComponent(token)}; Path=/; SameSite=Lax`;
}

export function newCsrfToken(): string {
  return crypto.randomUUID();
}
