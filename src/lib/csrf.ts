export function readCsrfCookie(): string {
  if (typeof document === "undefined") return "";
  const m = /(?:^|;\s*)csrf_token=([^;]+)/.exec(document.cookie);
  return m ? decodeURIComponent(m[1]) : "";
}
