import nodemailer from "nodemailer";
import { env } from "./env";

export type MailProvider = "resend" | "brevo" | "smtp";

export interface SendMailInput {
  to: string;
  subject: string;
  text: string;
}

export function resolveMailProvider(): MailProvider {
  const raw = env.MAIL_PROVIDER?.trim().toLowerCase();
  if (raw === "brevo" || raw === "smtp" || raw === "resend") return raw;
  return "resend";
}

export async function sendMail(input: SendMailInput): Promise<void> {
  const provider = resolveMailProvider();
  const from = env.MAIL_FROM?.trim() || "noreply@juandaartstone.com";

  if (provider === "resend") {
    const apiKey = env.RESEND_API_KEY?.trim();
    if (!apiKey || apiKey === "re_your-key") {
      if (process.env.NODE_ENV !== "production") {
        console.info(`[mail:resend] dev skipped for ${input.to}: ${input.subject}`);
      }
      return;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, text: input.text }),
    });
    if (!res.ok) {
      throw new Error(`Resend API error: ${res.status}`);
    }
    return;
  }

  if (provider === "brevo") {
    const apiKey = env.BREVO_API_KEY?.trim();
    if (!apiKey) {
      if (process.env.NODE_ENV !== "production") {
        console.info(`[mail:brevo] dev skipped for ${input.to}: ${input.subject}`);
      }
      return;
    }
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: from, name: "Juanda Art Stone" },
        to: [{ email: input.to }],
        subject: input.subject,
        textContent: input.text,
      }),
    });
    if (!res.ok) {
      throw new Error(`Brevo API error: ${res.status}`);
    }
    return;
  }

  // SMTP (port 465/587 TLS/STARTTLS — port 25 diblokir NAT VPS)
  const host = env.SMTP_HOST?.trim();
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[mail:smtp] dev skipped for ${input.to}: ${input.subject}`);
    }
    return;
  }
  const port = Number(env.SMTP_PORT || "465");
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
  await transporter.sendMail({
    from,
    to: input.to,
    subject: input.subject,
    text: input.text,
  });
}
