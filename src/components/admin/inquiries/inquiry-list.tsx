import { IconInbox, IconPhoto } from "@tabler/icons-react";
import { cn } from "cn";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";

export interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  productId: string | null;
  productName: string | null;
  productSlug: string | null;
  productThumbUrl: string | null;
  sourcePath: string;
  status: "new" | "read" | "replied" | "archived";
  createdAt: string;
}

export const INQUIRY_STATUS_LABELS: Record<InquiryRow["status"], string> = {
  new: "Baru",
  read: "Dibaca",
  replied: "Dibalas",
  archived: "Arsip",
};

export const INQUIRY_STATUS_BADGE_CLASS: Record<InquiryRow["status"], string> = {
  new: "border-primary/35 bg-primary/12 text-primary",
  read: "border-border bg-muted/60 text-foreground/85",
  replied: "border-secondary/40 bg-secondary/15 text-foreground",
  archived: "border-border/70 bg-muted/40 text-muted-foreground",
};

const AVATAR_TONES = [
  "bg-primary/12 text-primary border-primary/25",
  "bg-secondary/18 text-foreground border-secondary/35",
  "bg-muted text-foreground border-border",
  "bg-accent text-accent-foreground border-border",
] as const;

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function formatDisplayPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62") && digits.length >= 10) {
    const rest = digits.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ""}`;
  }
  return raw;
}

function relativeTime(iso: string): string {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return "Baru saja";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} hr lalu`;
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
  });
}

export function InquiryList({
  items,
  selectedId,
  selectedIds,
  showStatusPill,
  hasActiveFilters,
  onToggleSelect,
  onToggleSelectAll,
  onResetFilters,
  onSelect,
}: {
  items: InquiryRow[];
  selectedId: string | null;
  selectedIds: Set<string>;
  showStatusPill: boolean;
  hasActiveFilters: boolean;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onResetFilters?: () => void;
  onSelect: (item: InquiryRow) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2.5 px-6 py-14 text-center">
        <IconInbox className="size-6 text-muted-foreground/70" />
        <p className="text-sm font-medium text-foreground">
          {hasActiveFilters
            ? "Tidak ada pesan yang cocok dengan filter."
            : "Belum ada pertanyaan pada tab ini."}
        </p>
        <p className="max-w-xs text-xs text-muted-foreground">
          {hasActiveFilters
            ? "Coba ubah kata kunci pencarian atau pilih status lain."
            : "Pertanyaan baru dari halaman katalog maupun kontak akan muncul di sini."}
        </p>
        {hasActiveFilters && onResetFilters && (
          <Button type="button" size="sm" variant="outline" onClick={onResetFilters} className="mt-1">
            Reset Filter
          </Button>
        )}
      </div>
    );
  }

  const allSelected = items.length > 0 && items.every((item) => selectedIds.has(item.id));
  const selectedInView = items.filter((item) => selectedIds.has(item.id)).length;

  return (
    <div className="flex flex-col">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/80 bg-card/95 px-3.5 py-2 text-xs text-muted-foreground backdrop-blur-xs">
        <label className="flex cursor-pointer items-center gap-2">
          <Checkbox
            checked={allSelected}
            onCheckedChange={onToggleSelectAll}
            aria-label="Pilih semua pertanyaan di halaman ini"
          />
          <span>Pilih semua</span>
        </label>
        <span className="tabular-nums">
          {selectedInView > 0 ? `${selectedInView} dipilih` : `${items.length} pesan`}
        </span>
      </div>

      <div className="divide-y divide-border/70">
        {items.map((item) => {
          const active = item.id === selectedId;
          const isNew = item.status === "new";
          const showBadge = isNew || showStatusPill;

          return (
            <div
              key={item.id}
              className={cn(
                "flex items-start gap-2.5 border-l-2 px-3.5 py-3 transition-colors hover:bg-muted/50",
                active ? "border-l-primary bg-muted/75" : "border-l-transparent",
              )}
            >
              <div className="pt-1">
                <Checkbox
                  checked={selectedIds.has(item.id)}
                  onCheckedChange={() => onToggleSelect(item.id)}
                  aria-label={`Pilih ${item.name}`}
                />
              </div>

              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                    getAvatarTone(item.name),
                  )}
                >
                  {getInitials(item.name)}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        isNew ? "font-semibold text-foreground" : "font-medium text-foreground/90",
                      )}
                    >
                      {item.name}
                    </span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                      {relativeTime(item.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="tabular-nums">{formatDisplayPhone(item.phone)}</span>
                    {item.productName && (
                      <span className="inline-flex max-w-44 items-center gap-1 truncate rounded bg-muted/70 px-1.5 py-0.5 text-[11px] text-foreground/80">
                        <IconPhoto className="size-3 shrink-0 text-muted-foreground" />
                        <span className="truncate">{item.productName}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "line-clamp-1 text-xs",
                        isNew ? "text-foreground/90" : "text-muted-foreground",
                      )}
                    >
                      {item.message}
                    </p>
                    {showBadge && (
                      <span
                        className={cn(
                          "shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium",
                          INQUIRY_STATUS_BADGE_CLASS[item.status],
                        )}
                      >
                        {INQUIRY_STATUS_LABELS[item.status]}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
