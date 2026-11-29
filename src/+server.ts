import "./server/load";
import type { Server } from "vike/types";
import { app } from "./server/hono";

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4422;

// https://vike.dev/server
// Port terkunci 4422 di semua mode (dev/preview/prod). Boleh dioverride via env PORT,
// tapi default tidak pernah 3000 — origin dev & Better Auth mengikuti 4422.
export default {
  fetch: app.fetch,
  prod: {
    port,
    // Hanya Caddy yang boleh menjangkau app (FR-I05, FR-I12); X-Forwarded-For dipercaya karena itu.
    hostname: process.env.HOST ?? "127.0.0.1",
  },
} satisfies Server;
