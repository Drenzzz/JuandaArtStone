import { afterEach, describe, expect, it, mock } from "bun:test";
import nodemailer from "nodemailer";
import { env } from "./env";
import { resolveMailProvider, sendMail } from "./mailer";

describe("Multi-provider mailer (resend | brevo | smtp)", () => {
  const origFetch = globalThis.fetch;
  const origCreateTransport = nodemailer.createTransport;
  const savedEnv = {
    MAIL_PROVIDER: env.MAIL_PROVIDER,
    MAIL_FROM: env.MAIL_FROM,
    RESEND_API_KEY: env.RESEND_API_KEY,
    BREVO_API_KEY: env.BREVO_API_KEY,
    SMTP_HOST: env.SMTP_HOST,
    SMTP_PORT: env.SMTP_PORT,
    SMTP_SECURE: env.SMTP_SECURE,
    SMTP_USER: env.SMTP_USER,
    SMTP_PASS: env.SMTP_PASS,
  };

  afterEach(() => {
    globalThis.fetch = origFetch;
    nodemailer.createTransport = origCreateTransport;
    for (const [k, v] of Object.entries(savedEnv)) {
      env[k] = v;
    }
  });

  it("default provider adalah resend", () => {
    delete env.MAIL_PROVIDER;
    expect(resolveMailProvider()).toBe("resend");
  });

  it("mengirim via Resend API saat MAIL_PROVIDER=resend", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = mock(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;

    env.MAIL_PROVIDER = "resend";
    env.RESEND_API_KEY = "re_test_123";
    env.MAIL_FROM = "admin@juandaartstone.com";

    await sendMail({ to: "user@juandaartstone.com", subject: "Test", text: "Body" });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://api.resend.com/emails");
  });

  it("mengirim via Brevo API saat MAIL_PROVIDER=brevo", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = mock(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response("{}", { status: 201 });
    }) as unknown as typeof fetch;

    env.MAIL_PROVIDER = "brevo";
    env.BREVO_API_KEY = "xkeysib-test";
    env.MAIL_FROM = "admin@juandaartstone.com";

    await sendMail({ to: "user@juandaartstone.com", subject: "Test Brevo", text: "Body Brevo" });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://api.brevo.com/v3/smtp/email");
    const body = JSON.parse(String(calls[0]?.init?.body)) as {
      sender: { email: string };
      to: Array<{ email: string }>;
      textContent: string;
    };
    expect(body.sender.email).toBe("admin@juandaartstone.com");
    expect(body.to[0]?.email).toBe("user@juandaartstone.com");
    expect(body.textContent).toBe("Body Brevo");
  });

  it("mengirim via SMTP saat MAIL_PROVIDER=smtp", async () => {
    const sent: Array<Record<string, unknown>> = [];
    nodemailer.createTransport = mock(() => ({
      sendMail: async (opts: Record<string, unknown>) => {
        sent.push(opts);
        return { messageId: "smtp-1" };
      },
    })) as unknown as typeof nodemailer.createTransport;

    env.MAIL_PROVIDER = "smtp";
    env.SMTP_HOST = "smtp.gmail.com";
    env.SMTP_PORT = "465";
    env.SMTP_USER = "admin@juandaartstone.com";
    env.SMTP_PASS = "app-password";
    env.MAIL_FROM = "admin@juandaartstone.com";

    await sendMail({ to: "info@juandaartstone.com", subject: "Test SMTP", text: "Body SMTP" });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("info@juandaartstone.com");
    expect(sent[0]?.subject).toBe("Test SMTP");
  });
});
