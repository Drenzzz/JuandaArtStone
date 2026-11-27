import { useState } from "react";
import {
  IconArticle,
  IconBox,
  IconExternalLink,
  IconInbox,
  IconLayoutDashboard,
  IconMenu2,
  IconMoon,
  IconPhoto,
  IconSettings,
  IconSun,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { AnimatePresence, domMax, LayoutGroup, LazyMotion, m } from "motion/react";
import { usePageContext } from "vike-react/usePageContext";
import { useAdminTheme } from "../../hooks/use-admin-theme";
import { apiGet } from "../../lib/api-client";
import { signOut } from "../../lib/auth-client";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { type AdminNavItem, MobileNavDrawer } from "./mobile-nav-drawer";
import { type AdminUserSummary, ProfileMenuCard } from "./profile-menu-card";

const ADMIN_LINKS: AdminNavItem[] = [
  { href: "/admin", label: "Overview", exact: true, icon: IconLayoutDashboard },
  { href: "/admin/products", label: "Produk", exact: false, icon: IconBox },
  { href: "/admin/articles", label: "Artikel", exact: false, icon: IconArticle },
  { href: "/admin/portfolio", label: "Portofolio", exact: false, icon: IconPhoto },
  { href: "/admin/inquiries", label: "Inquiries", exact: false, showBadge: true, icon: IconInbox },
  { href: "/admin/settings", label: "Pengaturan", exact: false, icon: IconSettings },
];

function StoneSlabMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-primary"
      fill="none"
    >
      <rect x="3" y="4" width="12" height="7" rx="1.5" fill="currentColor" opacity="0.95" />
      <rect x="9" y="13" width="12" height="7" rx="1.5" fill="currentColor" opacity="0.55" />
      <rect x="3" y="13" width="4" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function AdminNavbar() {
  const pageContext = usePageContext();
  const pathname = pageContext.urlPathname;
  const user = (pageContext.user as AdminUserSummary | null) ?? null;
  const { resolvedTheme, toggleTheme } = useAdminTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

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

  const desktopLinks: AdminNavItem[] =
    user?.role === "ADMIN"
      ? [...ADMIN_LINKS, { href: "/admin/users", label: "Pengguna", exact: false, icon: IconUsers }]
      : ADMIN_LINKS;

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <LazyMotion features={domMax}>
        <div className="flex h-full w-full items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="group flex items-center gap-2.5 rounded-lg py-1 pr-1 transition-opacity hover:opacity-90"
            >
              <StoneSlabMark />
              <span className="font-serif text-base font-semibold tracking-tight text-foreground">
                Juanda Art Stone
              </span>
            </a>
            <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />
            <span className="hidden rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary sm:inline-block">
              CMS
            </span>
          </div>

          <LayoutGroup id="admin-nav">
            <nav
              aria-label="Navigasi admin"
              onMouseLeave={() => setHoveredHref(null)}
              className="hidden items-center gap-0.5 rounded-xl border border-border/80 bg-card/75 p-1 shadow-xs md:flex"
            >
              {desktopLinks.map((link) => {
                const active = link.exact
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
                const isHovered = hoveredHref === link.href;
                const Icon = link.icon;

                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHoveredHref(link.href)}
                    className={cn(
                      "relative inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors lg:px-3",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {isHovered && !active && (
                      <m.span
                        layoutId="admin-nav-hover"
                        transition={{ type: "spring", stiffness: 500, damping: 36 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-muted/65"
                      />
                    )}

                    {active && (
                      <>
                        <m.span
                          layoutId="admin-nav-active-pill"
                          transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.8 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-muted shadow-2xs ring-1 ring-border/70"
                        />
                        <m.span
                          layoutId="admin-nav-active-bar"
                          transition={{ type: "spring", stiffness: 440, damping: 34, mass: 0.8 }}
                          className="absolute inset-x-2.5 -bottom-1 h-0.5 rounded-full bg-primary"
                        />
                      </>
                    )}

                    <Icon
                      className={cn(
                        "hidden size-4 shrink-0 xl:inline-block",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                    <span>{link.label}</span>
                    {link.showBadge && newInquiries > 0 && (
                      <Badge variant="default" className="h-4 min-w-4 px-1 text-[11px] tabular-nums">
                        {newInquiries}
                      </Badge>
                    )}
                  </a>
                );
              })}
            </nav>
          </LayoutGroup>

          <div className="flex items-center gap-1.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Lihat situs publik"
              aria-label="Lihat situs publik"
              className="hidden size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
            >
              <IconExternalLink className="size-4" />
            </a>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="relative size-9 cursor-pointer overflow-hidden"
              aria-label="Ubah tema"
              onClick={toggleTheme}
            >
              <AnimatePresence mode="wait" initial={false}>
                {resolvedTheme === "dark" ? (
                  <m.span
                    key="sun"
                    initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center justify-center"
                  >
                    <IconSun className="size-4" />
                  </m.span>
                ) : (
                  <m.span
                    key="moon"
                    initial={{ opacity: 0, rotate: 45, scale: 0.7 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -45, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center justify-center"
                  >
                    <IconMoon className="size-4" />
                  </m.span>
                )}
              </AnimatePresence>
            </Button>

            <ProfileMenuCard
              user={user}
              pathname={pathname}
              onSignOut={() => void handleSignOut()}
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 cursor-pointer md:hidden"
              aria-label={mobileOpen ? "Tutup menu admin" : "Buka menu admin"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <m.span
                    key="close"
                    initial={{ opacity: 0, rotate: -45 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 45 }}
                    transition={{ duration: 0.14 }}
                  >
                    <IconX className="size-5" />
                  </m.span>
                ) : (
                  <m.span
                    key="menu"
                    initial={{ opacity: 0, rotate: 45 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: -45 }}
                    transition={{ duration: 0.14 }}
                  >
                    <IconMenu2 className="size-5" />
                  </m.span>
                )}
              </AnimatePresence>
            </Button>
          </div>
        </div>

        <MobileNavDrawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          links={ADMIN_LINKS}
          pathname={pathname}
          user={user}
          newInquiries={newInquiries}
          resolvedTheme={resolvedTheme}
          onToggleTheme={toggleTheme}
          onSignOut={() => void handleSignOut()}
        />
      </LazyMotion>
    </header>
  );
}
