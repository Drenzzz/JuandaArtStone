import { redirect } from "vike/abort";
import type { PageContext } from "vike/types";

const PUBLIC_ADMIN_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export function guard(pageContext: PageContext) {
  const pathname = pageContext.urlPathname;
  if (PUBLIC_ADMIN_PATHS.has(pathname)) {
    if (pathname === "/admin/login" && pageContext.user) {
      throw redirect("/admin");
    }
    return;
  }

  if (!pageContext.user) {
    throw redirect("/admin/login");
  }

  if (pathname === "/admin/account") {
    throw redirect("/admin/settings#akun");
  }
}
