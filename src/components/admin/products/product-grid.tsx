import { IconPhoto, IconPhotoOff, IconPlus, IconStarFilled } from "@tabler/icons-react";
import { cn } from "cn";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { ProductActionsMenu } from "./product-actions-menu";
import type { AdminProductRow } from "./product-table";

function collectSpecs(row: AdminProductRow): string[] {
  return [row.materialType, row.finish, row.size, row.thickness]
    .map((v) => v?.trim() ?? "")
    .filter(Boolean)
    .slice(0, 3);
}

export function ProductGrid({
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
  items: AdminProductRow[];
  isTrash: boolean;
  hasActiveFilters?: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onDetail: (row: AdminProductRow) => void;
  onEdit: (row: AdminProductRow) => void;
  onTogglePublish: (row: AdminProductRow) => void;
  onTrash: (row: AdminProductRow, force: boolean) => void;
  onRestore: (row: AdminProductRow) => void;
  onResetFilters?: () => void;
  onCreate?: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          {hasActiveFilters ? "Tidak ada produk yang cocok dengan filter." : "Belum ada produk."}
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          {hasActiveFilters
            ? "Coba ubah kata kunci pencarian, status, atau kategori."
            : "Tambahkan produk batu alam pertama Anda untuk mulai mengisi katalog."}
        </p>
        {hasActiveFilters && onResetFilters ? (
          <Button type="button" size="sm" variant="outline" onClick={onResetFilters}>
            Reset Filter
          </Button>
        ) : !isTrash && onCreate ? (
          <Button type="button" size="sm" onClick={onCreate}>
            <IconPlus data-icon="inline-start" className="size-4" />
            Tambah Produk
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((row) => {
        const specs = collectSpecs(row);
        const imageCount = row.imageCount ?? (row.thumbUrl ? 1 : 0);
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
            <div className="relative aspect-[4/3] overflow-hidden bg-muted/50">
              <button
                type="button"
                onClick={() => onDetail(row)}
                aria-label={`Lihat detail ${row.name}`}
                className="block h-full w-full cursor-pointer text-left"
              >
                {row.thumbUrl ? (
                  <img
                    src={row.thumbUrl}
                    alt={row.name}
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
                      aria-label={`Pilih ${row.name}`}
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

                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border border-border/70 bg-popover/90 px-2 py-0.5 text-[11px] font-medium tabular-nums",
                    imageCount === 0 ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  <IconPhoto className="size-3" />
                  {imageCount}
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

                <ProductActionsMenu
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
                  {row.name}
                </button>
                <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                  /{row.slug}
                </p>
              </div>

              {row.shortDescriptionPlain && (
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {row.shortDescriptionPlain}
                </p>
              )}

              <div className="mt-auto space-y-2.5 pt-2">
                {specs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {specs.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-md border border-border/70 bg-muted/45 px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
                  <span>Diperbarui</span>
                  <span className="tabular-nums">
                    {new Date(row.updatedAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
