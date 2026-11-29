import type { RuntimeAdapter } from "@universal-middleware/core";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { dbPostgres } from "../database/drizzle/db";
import * as authSchema from "../database/drizzle/schema/auth";
import { env } from "./env";

function getDrizzleDb(_runtime?: RuntimeAdapter) {
  return dbPostgres();
}

function getDatabase(_runtime?: RuntimeAdapter): BetterAuthOptions["database"] {
  return drizzleAdapter(getDrizzleDb(_runtime), {
    provider: "pg",
    schema: authSchema,
  });
}

export async function sendResetEmail({ user, url }: { user: { email: string; name?: string }; url: string }) {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.MAIL_FROM?.trim() || "noreply@juandaartstone.com";
  if (!apiKey || apiKey === "re_your-key") {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[auth:reset-password] dev link for ${user.email}: ${url}`);
    }
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [user.email],
      subject: "Reset Kata Sandi — Juanda Art Stone",
      text: `Halo ${user.name ?? "Admin"},\n\nGunakan tautan berikut untuk mengatur ulang kata sandi Anda:\n${url}\n\nAbaikan email ini jika Anda tidak memintanya.`,
    }),
  });
}

export function getAuthConfig(runtime?: RuntimeAdapter): BetterAuthOptions {
  const isProd = process.env.NODE_ENV === "production";
  return {
    secret: env.BETTER_AUTH_SECRET,
    database: getDatabase(runtime),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "STAF",
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 hari sliding
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 12,
      sendResetPassword: sendResetEmail,
    },
    advanced: {
      useSecureCookies: isProd,
      ipAddress: {
        ipAddressHeaders: ["x-forwarded-for", "x-real-ip"],
      },
    },
    trustedOrigins: (env.TRUSTED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}
