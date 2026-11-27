import { useEffect, useRef, useState } from "react";
import {
  IconChevronDown,
  IconExternalLink,
  IconLogout,
  IconUser,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "cn";
import { AnimatePresence, m } from "motion/react";
import { Badge } from "../ui/badge";

export interface AdminUserSummary {
  name?: string;
  email?: string;
  role?: string;
}

export function getUserInitials(name?: string): string {
  if (!name) return "JA";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function ProfileMenuCard({
  user,
  pathname,
  onSignOut,
}: {
  user: AdminUserSummary | null;
  pathname: string;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const initials = getUserInitials(user?.name);
  const isAdmin = user?.role === "ADMIN";

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border/80 bg-card/85 pl-1.5 pr-3 text-sm font-medium text-foreground transition-colors hover:border-border hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          open && "border-primary/40 bg-muted/80",
        )}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold tracking-wide text-primary ring-1 ring-primary/25">
          {initials}
        </span>
        <span className="max-w-28 truncate">{user?.name ?? "Akun"}</span>
        <m.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex items-center text-muted-foreground"
        >
          <IconChevronDown className="size-3.5" />
        </m.span>
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            role="menu"
            aria-label="Menu profil"
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.7 }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/5"
          >
            <div className="flex items-start gap-3 border-b border-border/80 bg-muted/35 p-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold tracking-wide text-primary ring-1 ring-primary/25">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user?.name ?? "Pengguna"}
                  </p>
                  <Badge
                    variant={isAdmin ? "default" : "secondary"}
                    className="h-5 shrink-0 px-1.5 text-[10px] font-semibold tracking-wider"
                  >
                    {user?.role ?? "STAF"}
                  </Badge>
                </div>
                {user?.email && (
                  <p className="mt-0.5 break-all text-xs text-muted-foreground">{user.email}</p>
                )}
              </div>
            </div>

            <div className="p-1.5">
              <a
                role="menuitem"
                href="/admin/account"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-muted"
              >
                <IconUser className="size-4 text-muted-foreground" />
                <span>Pengaturan Akun</span>
              </a>

              {isAdmin && (
                <a
                  role="menuitem"
                  href="/admin/users"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                >
                  <IconUsers className="size-4 text-muted-foreground" />
                  <span>Manajemen Pengguna</span>
                </a>
              )}

              <a
                role="menuitem"
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-lg px-2.5 py-2 text-sm text-foreground transition-colors hover:bg-muted"
              >
                <span className="flex items-center gap-2.5">
                  <IconExternalLink className="size-4 text-muted-foreground" />
                  <span>Lihat Situs Publik</span>
                </span>
                <span className="text-[11px] text-muted-foreground">↗</span>
              </a>
            </div>

            <div className="border-t border-border/80 p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <IconLogout className="size-4" />
                <span>Keluar</span>
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
