import { IconEdit, IconEye, IconRestore, IconTrash, IconWorld, IconWorldOff } from "@tabler/icons-react";
import { t } from "../../../lib/messages/id";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../ui/table";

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
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onDetail,
  onEdit,
  onTogglePublish,
  onTrash,
  onRestore,
}: {
  items: AdminProjectRow[];
  isTrash: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: () => void;
  onDetail: (row: AdminProjectRow) => void;
  onEdit: (row: AdminProjectRow) => void;
  onTogglePublish: (row: AdminProjectRow) => void;
  onTrash: (row: AdminProjectRow, force: boolean) => void;
  onRestore: (row: AdminProjectRow) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Tidak ada proyek portofolio pada filter ini.
      </div>
    );
  }

  const allSelected = Boolean(selectedIds && items.length > 0 && items.every((item) => selectedIds.has(item.id)));

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {onToggleSelectAll && (
              <TableHead className="w-10">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={onToggleSelectAll}
                  aria-label="Pilih semua proyek"
                />
              </TableHead>
            )}
            <TableHead className="w-16">Foto</TableHead>
            <TableHead>Proyek</TableHead>
            <TableHead>Kategori &amp; Lingkup</TableHead>
            <TableHead>Lokasi / Tahun</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-40 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id}>
              {onToggleSelect && (
                <TableCell>
                  <Checkbox
                    checked={Boolean(selectedIds?.has(row.id))}
                    onCheckedChange={() => onToggleSelect(row.id)}
                    aria-label={`Pilih ${row.title}`}
                  />
                </TableCell>
              )}
              <TableCell>
                {row.thumbUrl ? (
                  <img src={row.thumbUrl} alt={row.title} className="size-10 rounded object-cover" />
                ) : (
                  <div className="flex size-10 items-center justify-center rounded bg-muted text-[10px] text-muted-foreground">
                    —
                  </div>
                )}
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onDetail(row)}
                  className="text-left font-medium hover:underline"
                >
                  {row.title}
                </button>
                <p className="text-xs text-muted-foreground">/{row.slug}</p>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {row.categoryName ?? "—"} · {t(`scope.${row.scope}`)}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground tabular-nums">
                {row.location ?? "—"} {row.year ? `(${row.year})` : ""}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Badge variant={row.status === "published" ? "default" : "outline"}>
                    {row.status === "published" ? "Terbit" : "Draft"}
                  </Badge>
                  {row.isFeatured && <Badge variant="secondary">Unggulan</Badge>}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {isTrash ? (
                    <>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Pulihkan ${row.title}`}
                        onClick={() => onRestore(row)}
                      >
                        <IconRestore className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Hapus permanen ${row.title}`}
                        onClick={() => onTrash(row, true)}
                      >
                        <IconTrash className="size-4 text-destructive" />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Detail ${row.title}`}
                        onClick={() => onDetail(row)}
                      >
                        <IconEye className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Edit ${row.title}`}
                        onClick={() => onEdit(row)}
                      >
                        <IconEdit className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={row.status === "published" ? `Tarik ke draft ${row.title}` : `Terbitkan ${row.title}`}
                        onClick={() => onTogglePublish(row)}
                      >
                        {row.status === "published" ? (
                          <IconWorldOff className="size-4" />
                        ) : (
                          <IconWorld className="size-4" />
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Buang ${row.title}`}
                        onClick={() => onTrash(row, false)}
                      >
                        <IconTrash className="size-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
