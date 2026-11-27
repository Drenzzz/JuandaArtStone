import { describe, expect, test } from "bun:test";
import { checkRateLimit, ipHash, getClientIp, _resetRateLimit } from "./rate-limit";

describe("rate limit", () => {
  test("3 lolos, ke-4 ditolak", () => {
    _resetRateLimit();
    expect(checkRateLimit("ip1", 0)).toBe(true);
    expect(checkRateLimit("ip1", 1)).toBe(true);
    expect(checkRateLimit("ip1", 2)).toBe(true);
    expect(checkRateLimit("ip1", 3)).toBe(false);
  });
  test("IP berbeda tidak terpengaruh", () => {
    expect(checkRateLimit("ip2", 3)).toBe(true);
  });
  test("ip dari header trust-proxy", () => {
    const r = new Request("http://x/", { headers: { "x-forwarded-for": "1.2.3.4, 127.0.0.1" } });
    expect(getClientIp(r)).toBe("1.2.3.4");
    expect(ipHash(r, "salt")).toBe(ipHash(r, "salt"));
    expect(ipHash(r, "salt")).not.toBe(ipHash(r, "other"));
  });
});
