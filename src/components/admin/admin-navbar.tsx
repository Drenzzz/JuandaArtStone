import { useState } from "react";
import {
  IconLogout,
  IconMenu2,
  IconMoon,
  IconSun,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { domAnimation, LazyMotion, m } from "motion/react";
import { usePageContext } from "vike-react/usePageContext";
import { useAdminTheme } from "../../hooks/use-admin-theme";
import { apiGet } from "../../lib/api-client";
import { signOut } from "../../lib/auth-client";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/products", label: "Produk", exact: false },
  { href: "/admin/articles", label: "Artikel", exact: false },
  { href: "/admin/portfolio", label: "Portofolio", exact: false },
  { href: "/admin/inquiries", label: "Inquiries", exact: false, showBadge: true },
  { href: "/admin/settings", label: "Pengaturan", exact: false },
];

export function AdminNavbar() {
  const pageContext = usePageContext();
  const pathname = pageContext.urlPathname;
  const user = pageContext.user as { name?: string; email?: string; role?: string } | null;
  const { resolvedTheme, toggleTheme } = useAdminTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => apiGet<{ newInquiries: number }>("/api/v1/admin/stats"),
    staleTime: 30_000,
  });

  const newInquiries = stats?.newInquiries ?? 0;

  async function handleSignOut() {
    await signOut();
    window.location.href = "/admin/login";
  }

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/85 backdrop-blur-md">
      <LazyMotion features={domAnimation}>
        <div className="flex h-full w-full items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-6">
            <a href="/admin" className="text-sm font-semibold tracking-tight">
              Juanda Art Stone
            </a>

            <nav aria-label="Navigasi admin" className="hidden items-center gap-1 md:flex">
              {ADMIN_LINKS.map((link) => {
                const active = link.exact
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {active && (
                      <m.span
                        layoutId="admin-nav-active"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-md bg-muted"
                      />
                    )}
                    <span>{link.label}</span>
                    {link.showBadge && newInquiries > 0 && (
                      <Badge variant="default" className="h-4 min-w-4 px-1 text-[11px] tabular-nums">
                        {newInquiries}
                      </Badge>
                    )}
                  </a>
                );
              })}
              {user?.role === "ADMIN" && (
                <a
                  href="/admin/users"
                  aria-current={pathname.startsWith("/admin/users") ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-8 items-center rounded-md px-3 text-sm font-medium transition-colors",
                    pathname.startsWith("/admin/users")
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {pathname.startsWith("/admin/users") && (
                    <m.span
                      layoutId="admin-nav-active"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-md bg-muted"
                    />
                  )}
                  Pengguna
                </a>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 cursor-pointer"
              aria-label="Ubah tema"
              onClick={toggleTheme}
            >
              {resolvedTheme === "dark" ? <IconSun className="size-4" /> : <IconMoon className="size-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" size="sm" className="hidden md:inline-flex" />}
              >
                <IconUser className="size-4" />
                <span className="max-w-32 truncate">{user?.name ?? "Akun"}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <div className="truncate font-medium text-foreground">{user?.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {user?.email} · {user?.role ?? "STAF"}
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<a href="/admin/account" />}>
                  <IconUser className="size-4" />
                  Pengaturan Akun
                </DropdownMenuItem>
                {user?.role === "ADMIN" && (
                  <DropdownMenuItem render={<a href="/admin/users" />}>
                    <IconUsers className="size-4" />
                    Manajemen Pengguna
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => void handleSignOut()}>
                  <IconLogout className="size-4" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="md:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={<Button variant="ghost" size="icon-sm" aria-label="Menu admin" />}
                >
                  <IconMenu2 className="size-5" />
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <SheetHeader>
                    <SheetTitle>Juanda Art Stone</SheetTitle>
                  </SheetHeader>
                  <nav className="flex flex-col gap-1 px-4 py-4">
                    {ADMIN_LINKS.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex h-10 items-center justify-between rounded-md px-3 text-sm font-medium hover:bg-muted"
                      >
                        <span>{link.label}</span>
                        {link.showBadge && newInquiries > 0 && (
                          <Badge variant="default">{newInquiries}</Badge>
                        )}
                      </a>
                    ))}
                    {user?.role === "ADMIN" && (
                      <a
                        href="/admin/users"
                        onClick={() => setMobileOpen(false)}
                        className="flex h-10 items-center rounded-md px-3 text-sm font-medium hover:bg-muted"
                      >
                        Pengguna
                      </a>
                    )}
                    <a
                      href="/admin/account"
                      onClick={() => setMobileOpen(false)}
                      className="flex h-10 items-center rounded-md px-3 text-sm font-medium hover:bg-muted"
                    >
                      Akun
                    </a>
                    <Button
                      type="button"
                      variant="destructive"
                      className="mt-4 justify-start"
                      onClick={() => void handleSignOut()}
                    >
                      <IconLogout className="size-4" />
                      Keluar
                    </Button>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </LazyMotion>
    </header>
  );
}
