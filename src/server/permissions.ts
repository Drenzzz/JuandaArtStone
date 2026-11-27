import { enhance, type RuntimeAdapter, type UniversalMiddleware } from "@universal-middleware/core";
import { getAuth } from "./better-auth-handler";

export type Role = "ADMIN" | "STAF";

export async function currentRole(request: Request, runtime: RuntimeAdapter): Promise<Role | null> {
  const session = await getAuth(runtime).api.getSession({ headers: request.headers });
  return (session?.user as { role?: Role } | undefined)?.role ?? null;
}

export function requireAuthMiddleware(): UniversalMiddleware {
  return enhance(
    async (request, context, _runtime) => {
      if (!request.headers.get("cookie") || !request.headers.get("cookie")?.includes("better-auth")) {
        return {
          ...context,
          authBlocked: new Response(
            JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Unauthorized" } }),
            { status: 401, headers: { "Content-Type": "application/json" } },
          ),
        } as never;
      }
      return context;
    },
    { name: "juanda:require-auth", immutable: false },
  );
}

export function can(permission: string, role: Role | null): boolean {
  if (permission === "user:manage") return role === "ADMIN";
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
