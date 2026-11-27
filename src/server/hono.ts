import vike from "@vikejs/hono";
import { Hono } from "hono";
import { betterAuthHandler, betterAuthSessionMiddleware } from "./better-auth-handler";
import { securityHeadersMiddleware } from "./csp";
import { csrfMiddleware } from "./csrf";
import { dbMiddleware } from "./db-middleware";
import {
  createProductHandler,
  deleteProductHandler,
  listProductsHandler,
  updateProductHandler,
} from "./products";
import { createInquiryHandler, csrfHandler, healthHandler } from "./routes";
import { registerSeoRoutes } from "./seo-routes";

function getApp() {
  const app = new Hono();

  // Middleware global Hono (method ALL + path "*" valid sebelum vike(app))
  app.use("*", securityHeadersMiddleware);
  app.use("*", csrfMiddleware);

  vike(app, [
    // Make database available in Context as `context.db`
    dbMiddleware,
    // Append Better Auth user to context
    betterAuthSessionMiddleware,
    // Better Auth route. See https://better-auth.com/docs/installation
    betterAuthHandler,
    listProductsHandler,
    createProductHandler,
    updateProductHandler,
    deleteProductHandler,
    healthHandler,
    csrfHandler,
    createInquiryHandler,
  ]);

  // Route konkret Hono wajib didaftarkan SETELAH vike(app) (@vikejs/hono assertNoRouteBefore)
  registerSeoRoutes(app);

  return app;
}

export const app = getApp();
