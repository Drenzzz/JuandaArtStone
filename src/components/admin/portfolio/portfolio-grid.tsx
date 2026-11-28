import { IconPhoto, IconPhotoOff, IconPlus, IconStarFilled } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../../lib/messages/id";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { PortfolioActionsMenu } from "./portfolio-actions-menu";
import type { AdminProjectRow } from "./portfolio-table";

export function PortfolioGrid({
  items,
  isTrash,
  hasActiveFilters,
  selectedIds,
  onToggleSelect,
  onDetail,
  onEdit,
  onTogglePublish,
  onTrash,
  onRestore,
  onResetFilters,
  onCreate,
}: {
  items: AdminProjectRow[];
  isTrash: boolean;
  hasActiveFilters?: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onDetail: (row: AdminProjectRow) => void;
  onEdit: (row: AdminProjectRow) => void;
  onTogglePublish: (row: AdminProjectRow) => void;
  onTrash: (row: AdminProjectRow, force: boolean) => void;
  onRestore: (row: AdminProjectRow) => void;
  onResetFilters?: () => void;
  onCreate?: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          {hasActiveFilters ? "Tidak ada proyek yang cocok dengan filter." : "Belum ada proyek portofolio."}
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          {hasActiveFilters
            ? "Coba ubah kata kunci pencarian, status, atau kategori."
            : "Tambahkan proyek pemasangan batu alam pertama Anda beserta galeri dokumentasinya."}
        </p>
        {hasActiveFilters && onResetFilters ? (
          <Button type="button" size="sm" variant="outline" onClick={onResetFilters}>
            Reset Filter
          </Button>
        ) : !isTrash && onCreate ? (
          <Button type="button" size="sm" onClick={onCreate}>
            <IconPlus data-icon="inline-start" className="size-4" />
            Tambah Proyek
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((row) => {
        const selected = selectedIds.has(row.id);
        const statusLabel = isTrash ? "Sampah" : row.status === "published" ? "Terbit" : "Draft";
        const statusClass = isTrash
          ? "border-destructive/30 bg-popover/90 text-destructive"
          : row.status === "published"
            ? "border-secondary/40 bg-popover/90 text-foreground"
            : "border-border/70 bg-popover/90 text-muted-foreground";

        return (
          <article
            key={row.id}
            className={cn(
              "group flex flex-col overflow-hidden rounded-xl border bg-card transition-colors",
              selected ? "border-primary ring-1 ring-primary/40" : "border-border/80 hover:border-border",
            )}
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-muted/50">
              <button
                type="button"
                onClick={() => onDetail(row)}
                aria-label={`Lihat detail ${row.title}`}
                className="block h-full w-full cursor-pointer text-left"
              >
                {row.thumbUrl ? (
                  <img
                    src={row.thumbUrl}
                    alt={row.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-muted-foreground">
                    <IconPhotoOff className="size-6 opacity-60" />
                    <span className="text-xs font-medium">Belum ada foto</span>
                  </div>
                )}
              </button>

              <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <div className="flex size-6 items-center justify-center rounded-md border border-border/70 bg-popover/90">
                    <Checkbox
                      checked={selected}
                      onCheckedChange={() => onToggleSelect(row.id)}
                      aria-label={`Pilih ${row.title}`}
                    />
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                      statusClass,
                    )}
                  >
                    {statusLabel}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-popover/90 px-2 py-0.5 text-[11px] font-medium tabular-nums text-foreground">
                  <IconPhoto className="size-3 text-muted-foreground" />
                  {row.imageCount}
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="truncate font-medium text-foreground/80">
                    {row.categoryName ?? "Tanpa kategori"}
                  </span>
                  {row.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-primary/12 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      <IconStarFilled className="size-2.5" />
                      Unggulan
                    </span>
                  )}
                </div>

                <PortfolioActionsMenu
                  row={row}
                  isTrash={isTrash}
                  onDetail={onDetail}
                  onEdit={onEdit}
                  onTogglePublish={onTogglePublish}
                  onTrash={onTrash}
                  onRestore={onRestore}
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onDetail(row)}
                  className="cursor-pointer text-left text-base font-semibold leading-snug text-foreground hover:text-primary"
                >
                  {row.title}
                </button>
                <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                  /{row.slug}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                <span className="rounded bg-muted/60 px-2 py-0.5">{t(`scope.${row.scope}`)}</span>
                {row.location && <span className="rounded bg-muted/60 px-2 py-0.5">{row.location}</span>}
                {row.year && <span className="rounded bg-muted/60 px-2 py-0.5 tabular-nums">{row.year}</span>}
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
                <span>{isTrash ? "Dihapus sementara" : "Diperbarui"}</span>
                <span className="tabular-nums">
                  {new Date(row.updatedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
