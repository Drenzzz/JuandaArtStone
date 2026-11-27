import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";

type PostgresDb = ReturnType<typeof drizzlePostgres>;

let cachedUrl: string | undefined;
let cachedDb: PostgresDb | undefined;

export function dbPostgres(): PostgresDb {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Missing DATABASE_URL in .env file");
  }
  if (!cachedDb || cachedUrl !== url) {
    cachedUrl = url;
    cachedDb = drizzlePostgres(postgres(url, { max: 10 }));
  }
  return cachedDb;
}
