import { IconPhoto, IconPlus, IconStarFilled } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../../lib/messages/id";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../ui/table";
import { PortfolioActionsMenu } from "./portfolio-actions-menu";

export interface AdminProjectRow {
  id: string;
  categoryId: string;
  categoryName: string | null;
  title: string;
  slug: string;
  descriptionHtml: string | null;
  location: string | null;
  year: number | null;
  scope: "facade" | "floor" | "pool" | "other";
  status: "draft" | "published";
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  thumbUrl: string | null;
  imageCount: number;
  deletedAt: string | null;
  updatedAt: string;
}

export function PortfolioTable({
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
  items: AdminProjectRow[];
  isTrash: boolean;
  hasActiveFilters?: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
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
                aria-label="Pilih semua proyek di halaman ini"
              />
            </TableHead>
            <TableHead>Proyek</TableHead>
            <TableHead>Kategori &amp; Lingkup</TableHead>
            <TableHead className="hidden sm:table-cell">Lokasi &amp; Tahun</TableHead>
            <TableHead className="hidden text-right md:table-cell">Galeri</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden text-right lg:table-cell">
              {isTrash ? "Dihapus" : "Diperbarui"}
            </TableHead>
            <TableHead className="w-14 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => {
            const selected = selectedIds.has(row.id);
            const statusLabel = isTrash ? "Sampah" : row.status === "published" ? "Terbit" : "Draft";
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
                    aria-label={`Pilih ${row.title}`}
                  />
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onDetail(row)}
                      aria-label={`Lihat ${row.title}`}
                      className="h-9 w-14 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border/70 bg-muted/50"
                    >
                      {row.thumbUrl ? (
                        <img
                          src={row.thumbUrl}
                          alt={row.title}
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
                          {row.title}
                        </button>
                        {row.isFeatured && (
                          <span
                            title="Proyek Unggulan"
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
                  <div className="flex flex-col">
                    <span className="text-foreground/90">{row.categoryName ?? "—"}</span>
                    <span className="text-xs text-muted-foreground">{t(`scope.${row.scope}`)}</span>
                  </div>
                </TableCell>

                <TableCell className="hidden text-xs text-muted-foreground tabular-nums sm:table-cell">
                  {row.location || row.year
                    ? `${row.location ?? "—"}${row.year ? ` (${row.year})` : ""}`
                    : "—"}
                </TableCell>

                <TableCell className="hidden text-right md:table-cell">
                  <span className="inline-flex items-center justify-end gap-1 text-xs tabular-nums text-muted-foreground">
                    <IconPhoto className="size-3.5" />
                    {row.imageCount}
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

                <TableCell className="hidden text-right text-xs tabular-nums text-muted-foreground lg:table-cell">
                  {new Date(row.updatedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </TableCell>

                <TableCell className="text-right">
                  <PortfolioActionsMenu
                    row={row}
                    isTrash={isTrash}
                    onDetail={onDetail}
                    onEdit={onEdit}
                    onTogglePublish={onTogglePublish}
                    onTrash={onTrash}
                    onRestore={onRestore}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
