import { usePageContext } from "vike-react/usePageContext";
import { AdminShell } from "../../components/admin/admin-shell";

const AUTH_PAGES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { urlPathname } = usePageContext();
  if (AUTH_PAGES.has(urlPathname)) {
    return <>{children}</>;
  }
  return <AdminShell>{children}</AdminShell>;
}
