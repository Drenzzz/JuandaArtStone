import { createHash } from "node:crypto";

const MAX = 3;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"
  );
}

export function ipHash(request: Request, salt: string): string {
  return createHash("sha256").update(`${clientIp(request)}${salt}`).digest("hex");
}

export function checkRateLimit(key: string, now: number = Date.now()): boolean {
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX) {
    hits.set(key, list);
    return false;
  }
  list.push(now);
  hits.set(key, list);
  return true;
}

export function isRateLimited(hash: string): boolean {
  return !checkRateLimit(hash);
}

export function getClientIp(request: Request): string {
  return clientIp(request);
}

// Untuk testing: reset state
export function _resetRateLimit(): void {
  hits.clear();
}
