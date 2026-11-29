import type { RuntimeAdapter } from "@universal-middleware/core";
import { getAuth } from "./better-auth-handler";

export type Role = "ADMIN" | "STAF";

export interface AuthSession {
  userId: string;
  role: Role;
}

function unauthorizedResponse(): Response {
  return new Response(
    JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }),
    { status: 401, headers: { "Content-Type": "application/json" } },
  );
}

export async function currentRole(request: Request, runtime: RuntimeAdapter): Promise<Role | null> {
  try {
    const session = await getAuth(runtime).api.getSession({ headers: request.headers });
    return (session?.user as { role?: Role } | undefined)?.role ?? null;
  } catch {
    return null;
  }
}

export async function requireAuth(
  request: Request,
  runtime: RuntimeAdapter,
): Promise<AuthSession | Response> {
  try {
    const session = await getAuth(runtime).api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return unauthorizedResponse();
    }
    const rawRole = (session.user as { role?: string }).role;
    const role: Role = rawRole === "ADMIN" ? "ADMIN" : "STAF";
    return { userId: session.user.id, role };
  } catch {
    return unauthorizedResponse();
  }
}

// Hanya ADMIN: kelola user, pengaturan bisnis, hapus permanen, hapus media.
// STAF: CRUD konten, kategori (soft), inquiry.
export const ADMIN_ONLY_PERMISSIONS = [
  "user:manage",
  "settings:write",
  "content:purge",
  "category:purge",
  "media:delete",
] as const;

export function can(permission: string, role: Role | null): boolean {
  if ((ADMIN_ONLY_PERMISSIONS as readonly string[]).includes(permission)) return role === "ADMIN";
  return role === "ADMIN" || role === "STAF";
}

export function requirePermission(permission: string, role: Role | null): Response | null {
  if (!can(permission, role)) {
    return new Response(
      JSON.stringify({ error: { code: "FORBIDDEN", message: "Forbidden" } }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    );
  }
  return null;
}
