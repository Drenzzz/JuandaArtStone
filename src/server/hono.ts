import vike from "@vikejs/hono";
import { Hono } from "hono";
import { betterAuthHandler, betterAuthSessionMiddleware } from "./better-auth-handler";
import { securityHeadersMiddleware } from "./csp";
import { csrfMiddleware } from "./csrf";
import { dbMiddleware } from "./db-middleware";
import { createInquiryHandler, csrfHandler, healthHandler } from "./routes";
import { createAdminCategoriesRouter } from "./routes/admin/categories";
import { createAdminContentRouter } from "./routes/admin/content";
import { createAdminCoreRouter, requireAdminHonoAuth } from "./routes/admin/core";
import { createAdminInquiriesRouter } from "./routes/admin/inquiries";
import { createAdminMediaRouter, createAdminUploadsRouter } from "./routes/admin/media";
import { createAdminSettingsRouter } from "./routes/admin/settings";
import { registerSeoRoutes } from "./seo-routes";

function getApp() {
  const app = new Hono();

  // Middleware global Hono (method ALL + path "*" valid sebelum vike(app))
  app.use("*", securityHeadersMiddleware);
  app.use("*", csrfMiddleware);
  app.use("*", async (c, next) => {
    await next();
    if (c.res.headers.has("Cache-Control")) return;
    const pathname = new URL(c.req.url).pathname;
    if (c.req.method === "GET" && !pathname.startsWith("/admin") && !pathname.startsWith("/api")) {
      const headers = new Headers(c.res.headers);
      headers.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      c.res = new Response(c.res.body, {
        status: c.res.status,
        statusText: c.res.statusText,
        headers,
      });
    } else if (pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      const headers = new Headers(c.res.headers);
      headers.set("Cache-Control", "no-store");
      c.res = new Response(c.res.body, {
        status: c.res.status,
        statusText: c.res.statusText,
        headers,
      });
    }
  });

  vike(app, [
    // Make database available in Context as `context.db`
    dbMiddleware,
    // Append Better Auth user to context
    betterAuthSessionMiddleware,
    // Better Auth route. See https://better-auth.com/docs/installation
    betterAuthHandler,
    healthHandler,
    csrfHandler,
    createInquiryHandler,
  ]);

  // Route konkret Hono wajib didaftarkan SETELAH vike(app) (@vikejs/hono assertNoRouteBefore)
  app.use("/api/v1/admin/*", requireAdminHonoAuth);
  app.route("/api/v1/admin/uploads", createAdminUploadsRouter());
  app.route("/api/v1/admin/media", createAdminMediaRouter());
  app.route("/api/v1/admin/categories", createAdminCategoriesRouter());
  app.route("/api/v1/admin/settings", createAdminSettingsRouter());
  app.route("/api/v1/admin/inquiries", createAdminInquiriesRouter());
  app.route("/api/v1/admin", createAdminCoreRouter());
  app.route("/api/v1/admin/:kind", createAdminContentRouter());
  registerSeoRoutes(app);

  return app;
}

export const app = getApp();
