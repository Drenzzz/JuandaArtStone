import { readCsrfCookie } from "./csrf";

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string[]>;

  constructor(status: number, code: string, message: string, details?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const FIELD_LABELS: Record<string, string> = {
  categoryId: "Kategori",
  title: "Judul",
  name: "Nama Produk",
  slug: "Slug URL",
  shortDescriptionHtml: "Ringkasan Singkat",
  descriptionHtml: "Deskripsi Lengkap",
  bodyHtml: "Isi Artikel",
  year: "Tahun",
  location: "Lokasi",
};

export function formatApiError(err: unknown): string {
  if (!(err instanceof ApiError)) {
    return err instanceof Error ? err.message : "Permintaan gagal diproses";
  }
  if (!err.details) return err.message;
  const parts = Object.entries(err.details)
    .filter(([, msgs]) => Array.isArray(msgs) && msgs.length > 0)
    .map(([field, msgs]) => `${FIELD_LABELS[field] ?? field}: ${msgs[0]}`);
  return parts.length > 0 ? `${err.message} (${parts.join("; ")})` : err.message;
}

async function ensureCsrfToken(): Promise<string> {
  const existing = readCsrfCookie();
  if (existing) return existing;
  const res = await fetch("/api/v1/csrf", { credentials: "same-origin" });
  const json = (await res.json()) as { data?: { token?: string } };
  return json.data?.token ?? "";
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) {
    headers["X-CSRF-Token"] = await ensureCsrfToken();
  }

  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    error?: { code?: string; message?: string; details?: Record<string, string[]> };
  };

  if (!res.ok) {
    throw new ApiError(
      res.status,
      json.error?.code ?? "INTERNAL_ERROR",
      json.error?.message ?? "Permintaan gagal diproses",
      json.error?.details,
    );
  }

  return (json.data !== undefined ? json.data : json) as T;
}

export function apiGet<T>(url: string): Promise<T> {
  return request<T>("GET", url);
}

export function apiGetRaw<T>(url: string): Promise<T> {
  return fetch(url, { credentials: "same-origin" }).then(async (res) => {
    const json = (await res.json().catch(() => ({}))) as T & {
      error?: { code?: string; message?: string; details?: Record<string, string[]> };
    };
    if (!res.ok) {
      throw new ApiError(
        res.status,
        json.error?.code ?? "INTERNAL_ERROR",
        json.error?.message ?? "Permintaan gagal diproses",
        json.error?.details,
      );
    }
    return json;
  });
}

export function apiPost<T>(url: string, body?: unknown): Promise<T> {
  return request<T>("POST", url, body);
}

export function apiPatch<T>(url: string, body?: unknown): Promise<T> {
  return request<T>("PATCH", url, body);
}

export function apiDelete<T = { deleted: boolean }>(url: string): Promise<T> {
  return request<T>("DELETE", url);
}
