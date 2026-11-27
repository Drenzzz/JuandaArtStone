// Seed admin pertama (05 §1). Env: ADMIN_INITIAL_EMAIL/PASSWORD/NAME.
// Usage: bun run seed:admin
import { eq } from "drizzle-orm";
import { dbPostgres } from "./drizzle/db";
import { user, account } from "./drizzle/schema/auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import * as authSchema from "./drizzle/schema/auth";
import { getAuthConfig } from "../server/better-auth";

const email = process.env.ADMIN_INITIAL_EMAIL ?? "admin@juandaartstone.com";
const password = process.env.ADMIN_INITIAL_PASSWORD ?? "ChangeMe!12chars-min";
const name = process.env.ADMIN_INITIAL_NAME ?? "Juanda";

if (password.length < 12) {
  console.error("Password admin kurang dari 12 karakter. Atur ADMIN_INITIAL_PASSWORD.");
  process.exit(1);
}

const db = dbPostgres();
const [existing] = await db.select().from(user).where(eq(user.email, email)).limit(1);
if (existing) {
  console.log(`Admin ${email} sudah ada (${existing.id}).`);
  process.exit(0);
}

const auth = betterAuth({
  ...getAuthConfig(),
  database: drizzleAdapter(db as never, { provider: "pg", schema: authSchema }),
});
const ctx = await auth.$context;
const hash = await ctx.password.hash(password);
const [row] = await db
  .insert(user)
  .values({
    id: crypto.randomUUID(),
    name,
    email,
    emailVerified: true,
    role: "ADMIN",
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  .returning();
await db.insert(account).values({
  id: crypto.randomUUID(),
  accountId: row.id,
  providerId: "credential",
  userId: row.id,
  password: hash,
  createdAt: new Date(),
  updatedAt: new Date(),
});
console.log(`Admin dibuat: ${email}`);
process.exit(0);
