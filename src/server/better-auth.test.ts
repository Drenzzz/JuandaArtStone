import { afterEach, describe, expect, it, mock } from "bun:test";
import { sendResetEmail } from "./better-auth";
import { env } from "./env";

describe("Password reset email (FIND-010)", () => {
  const originalFetch = globalThis.fetch;
  const originalKey = env.RESEND_API_KEY;
  const originalFrom = env.MAIL_FROM;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    env.RESEND_API_KEY = originalKey;
    env.MAIL_FROM = originalFrom;
  });

  it("mengirim request ke Resend API saat RESEND_API_KEY terisi", async () => {
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    globalThis.fetch = mock(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return new Response(JSON.stringify({ id: "email-1" }), { status: 200 });
    }) as unknown as typeof fetch;

    env.RESEND_API_KEY = "re_test_valid_key";
    env.MAIL_FROM = "auth@juandaartstone.com";

    await sendResetEmail({
      user: { email: "admin@juandaartstone.com", name: "Admin" },
      url: "https://juandaartstone.com/admin/reset-password?token=abc",
    });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://api.resend.com/emails");
    const body = JSON.parse(String(calls[0]?.init?.body)) as {
      from: string;
      to: string[];
      text: string;
    };
    expect(body.from).toBe("auth@juandaartstone.com");
    expect(body.to).toEqual(["admin@juandaartstone.com"]);
    expect(body.text).toContain("token=abc");
  });

  it("tidak memanggil Resend API bila RESEND_API_KEY kosong atau placeholder", async () => {
    const fetchMock = mock(async () => new Response("{}", { status: 200 }));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    env.RESEND_API_KEY = "";
    await sendResetEmail({
      user: { email: "admin@juandaartstone.com" },
      url: "http://localhost:4422/admin/reset-password?token=xyz",
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
