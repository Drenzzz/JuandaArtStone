import { betterAuthHandler, betterAuthSessionMiddleware } from "./better-auth-handler";
import { dbMiddleware } from "./db-middleware";
import {
  createProductHandler,
  deleteProductHandler,
  listProductsHandler,
  updateProductHandler,
} from "./products";
import vike from "@vikejs/hono";
import { Hono } from "hono";

import { cspMiddleware } from "./csp";
import { healthHandler, csrfHandler, createInquiryHandler } from "./routes";

function getApp() {
  const app = new Hono();

  vike(app, [
    // Make database available in Context as `context.db`
    dbMiddleware,
    cspMiddleware,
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

  return app;
}

export const app = getApp();
