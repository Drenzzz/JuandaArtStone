import "./server/load";
import type { Server } from "vike/types";
import { app } from "./server/hono";

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4422;

// https://vike.dev/server
export default {
  fetch: app.fetch,
  prod: {
    port,
  },
} satisfies Server;
