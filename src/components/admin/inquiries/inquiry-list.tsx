import { cn } from "cn";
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

function relativeTime(iso: string): string {
  const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diffSec < 60) return "Baru saja";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} hr lalu`;
  return new Date(iso).toLocaleDateString("id-ID");
}

const STATUS_LABELS: Record<InquiryRow["status"], string> = {
  new: "Baru",
  read: "Dibaca",
  replied: "Dibalas",
  archived: "Arsip",
};

export function InquiryList({
  items,
  selectedId,
  selectedIds,
  onToggleSelect,
  onSelect,
}: {
  items: InquiryRow[];
  selectedId: string | null;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onSelect: (item: InquiryRow) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        Tidak ada pesan pada filter ini.
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {items.map((item) => {
        const active = item.id === selectedId;
        const isNew = item.status === "new";
        return (
          <div
            key={item.id}
            className={cn(
              "flex items-start gap-2.5 px-3 py-3.5 transition-colors hover:bg-muted/60",
              active && "bg-muted",
            )}
          >
            {onToggleSelect && (
              <div className="pt-0.5">
                <Checkbox
                  checked={Boolean(selectedIds?.has(item.id))}
                  onCheckedChange={() => onToggleSelect(item.id)}
                  aria-label={`Pilih ${item.name}`}
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="flex min-w-0 flex-1 flex-col gap-1.5 text-left"
            >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {isNew && (
                  <span
                    aria-label="Belum dibaca"
                    className="size-2 shrink-0 rounded-full bg-primary"
                  />
                )}
                <span className={cn("truncate text-sm", isNew ? "font-semibold" : "font-medium")}>
                  {item.name}
                </span>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {relativeTime(item.createdAt)}
              </span>
            </div>

            <p className="truncate text-xs text-muted-foreground">
              {item.phone}
              {item.productName ? ` · ${item.productName}` : ""}
            </p>

            <div className="flex items-center justify-between gap-2">
              <p className="line-clamp-1 text-xs text-foreground/80">{item.message}</p>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {STATUS_LABELS[item.status]}
              </span>
            </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
