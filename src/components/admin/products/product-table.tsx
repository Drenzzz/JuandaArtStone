import { IconPhoto, IconPlus, IconStarFilled } from "@tabler/icons-react";
import { cn } from "cn";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { ProductActionsMenu } from "./product-actions-menu";

export interface AdminProductRow {
  id: string;
  categoryId: string;
  categoryName: string | null;
  name: string;
  slug: string;
  shortDescriptionHtml: string | null;
  shortDescriptionPlain: string | null;
  descriptionHtml: string | null;
  materialType: string | null;
  color: string | null;
  size: string | null;
  thickness: string | null;
  finish: string | null;
  usageHtml: string | null;
  status: "draft" | "published";
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  thumbUrl: string | null;
  imageCount?: number;
  updatedAt: string;
}

export function ProductTable({
  items,
  isTrash,
  hasActiveFilters,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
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
  onToggleSelectAll: () => void;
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

  const allSelected = items.length > 0 && items.every((item) => selectedIds.has(item.id));

  return (
    <div className="overflow-hidden rounded-xl border border-border/80 bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onToggleSelectAll}
                aria-label="Pilih semua produk di halaman ini"
              />
            </TableHead>
            <TableHead>Produk</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead className="hidden lg:table-cell">Spesifikasi</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Galeri</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden text-right md:table-cell">Diperbarui</TableHead>
            <TableHead className="w-14 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => {
            const primarySpec = [row.materialType, row.finish].filter(Boolean).join(" · ");
            const dimensionSpec = [row.size, row.thickness].filter(Boolean).join(" · ");
            const imageCount = row.imageCount ?? (row.thumbUrl ? 1 : 0);
            const selected = selectedIds.has(row.id);
            const statusLabel = isTrash
              ? "Sampah"
              : row.status === "published"
                ? "Terbit"
                : "Draft";
            const pillClass = isTrash
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : row.status === "published"
                ? "border-secondary/35 bg-secondary/12 text-foreground"
                : "border-border bg-muted/50 text-muted-foreground";

            return (
              <TableRow key={row.id} data-state={selected ? "selected" : undefined}>
                <TableCell>
                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => onToggleSelect(row.id)}
                    aria-label={`Pilih ${row.name}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onDetail(row)}
                      aria-label={`Lihat ${row.name}`}
                      className="size-11 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-border/70 bg-muted/50"
                    >
                      {row.thumbUrl ? (
                        <img
                          src={row.thumbUrl}
                          alt={row.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                          —
                        </div>
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onDetail(row)}
                          className="cursor-pointer truncate text-left font-medium text-foreground hover:text-primary"
                        >
                          {row.name}
                        </button>
                        {row.isFeatured && (
                          <span
                            title="Produk Unggulan"
                            className="inline-flex shrink-0 items-center gap-0.5 rounded bg-primary/12 px-1.5 py-0.5 text-[10px] font-semibold text-primary"
                          >
                            <IconStarFilled className="size-2.5" />
                            Unggulan
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono text-xs text-muted-foreground">/{row.slug}</p>
                    </div>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                  {row.categoryName ?? "—"}
                </TableCell>

                <TableCell className="hidden lg:table-cell">
                  {primarySpec || dimensionSpec ? (
                    <div className="space-y-0.5 text-xs">
                      {primarySpec && <p className="text-foreground/90">{primarySpec}</p>}
                      {dimensionSpec && <p className="text-muted-foreground">{dimensionSpec}</p>}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>

                <TableCell className="hidden text-right text-xs text-muted-foreground tabular-nums sm:table-cell">
                  <span className="inline-flex items-center justify-end gap-1">
                    <IconPhoto className="size-3.5" />
                    {imageCount}
                  </span>
                </TableCell>

                <TableCell>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                      pillClass,
                    )}
                  >
                    {statusLabel}
                  </span>
                </TableCell>

                <TableCell className="hidden text-right text-xs text-muted-foreground tabular-nums md:table-cell">
                  {new Date(row.updatedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex justify-end">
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
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
