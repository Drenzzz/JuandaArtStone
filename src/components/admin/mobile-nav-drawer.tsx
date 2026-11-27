import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  IconExternalLink,
  IconLogout,
  IconMoon,
  IconSettings,
  IconSun,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { cn } from "cn";
import { AnimatePresence, m } from "motion/react";
import { Badge } from "../ui/badge";
import { type AdminUserSummary, getUserInitials } from "./profile-menu-card";

export interface AdminNavItem {
  href: string;
  label: string;
  exact: boolean;
  showBadge?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

export function MobileNavDrawer({
  open,
  onClose,
  links,
  pathname,
  user,
  newInquiries,
  resolvedTheme,
  onToggleTheme,
  onSignOut,
}: {
  open: boolean;
  onClose: () => void;
  links: AdminNavItem[];
  pathname: string;
  user: AdminUserSummary | null;
  newInquiries: number;
  resolvedTheme: "light" | "dark";
  onToggleTheme: () => void;
  onSignOut: () => void;
}) {
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  const isAdmin = user?.role === "ADMIN";
  const initials = getUserInitials(user?.name);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi admin">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <m.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.85 }}
            className="fixed inset-y-0 right-0 flex w-[min(86vw,320px)] flex-col border-l border-border bg-popover text-popover-foreground shadow-2xl"
          >
            <div className="flex h-16 items-center justify-between border-b border-border/80 px-4">
              <div className="flex items-center gap-2.5">
                <span className="font-serif text-base font-semibold tracking-tight">
                  Juanda Art Stone
                </span>
                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary">
                  CMS
                </span>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={onClose}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <IconX className="size-5" />
              </button>
            </div>

            <div className="border-b border-border/80 bg-muted/30 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold tracking-wide text-primary ring-1 ring-primary/25">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user?.name ?? "Pengguna"}
                    </p>
                    <Badge
                      variant={isAdmin ? "default" : "secondary"}
                      className="h-4 px-1.5 text-[10px] font-semibold"
                    >
                      {user?.role ?? "STAF"}
                    </Badge>
                  </div>
                  {user?.email && (
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  )}
                </div>
              </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {links.map((link) => {
                const active = link.exact
                  ? pathname === link.href
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
                const Icon = link.icon;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/12 text-primary ring-1 ring-primary/20"
                        : "text-foreground/85 hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="size-4 shrink-0" />
                      <span>{link.label}</span>
                    </span>
                    {link.showBadge && newInquiries > 0 && (
                      <Badge variant="default" className="h-5 min-w-5 px-1.5 text-[11px] tabular-nums">
                        {newInquiries}
                      </Badge>
                    )}
                  </a>
                );
              })}

              {isAdmin && (
                <a
                  href="/admin/users"
                  onClick={onClose}
                  aria-current={pathname.startsWith("/admin/users") ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                    pathname.startsWith("/admin/users")
                      ? "bg-primary/12 text-primary ring-1 ring-primary/20"
                      : "text-foreground/85 hover:bg-muted hover:text-foreground",
                  )}
                >
                  <IconUsers className="size-4 shrink-0" />
                  <span>Pengguna</span>
                </a>
              )}

              <div className="my-3 border-t border-border/80" />

              <a
                href="/admin/settings"
                onClick={onClose}
                aria-current={pathname.startsWith("/admin/settings") ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  pathname.startsWith("/admin/settings")
                    ? "bg-primary/12 text-primary ring-1 ring-primary/20"
                    : "text-foreground/85 hover:bg-muted hover:text-foreground",
                )}
              >
                <IconSettings className="size-4 shrink-0" />
                <span>Pengaturan</span>
              </a>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="flex min-h-11 items-center justify-between rounded-lg px-3 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted hover:text-foreground"
              >
                <span className="flex items-center gap-3">
                  <IconExternalLink className="size-4 shrink-0" />
                  <span>Lihat Situs Publik</span>
                </span>
                <span className="text-xs text-muted-foreground">↗</span>
              </a>
            </nav>

            <div className="space-y-2 border-t border-border/80 p-3">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg border border-border/80 bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <span className="flex items-center gap-2.5">
                  {resolvedTheme === "dark" ? (
                    <IconSun className="size-4 text-primary" />
                  ) : (
                    <IconMoon className="size-4 text-primary" />
                  )}
                  <span>{resolvedTheme === "dark" ? "Mode Terang" : "Mode Gelap"}</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {resolvedTheme === "dark" ? "Dark" : "Light"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSignOut();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-destructive/12 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
              >
                <IconLogout className="size-4" />
                <span>Keluar</span>
              </button>
            </div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
