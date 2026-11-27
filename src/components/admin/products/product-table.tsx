import { IconEdit, IconEye, IconRestore, IconTrash, IconWorld, IconWorldOff } from "@tabler/icons-react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";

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
  updatedAt: string;
}

export function ProductTable({
  items,
  isTrash,
  onDetail,
  onEdit,
  onTogglePublish,
  onTrash,
  onRestore,
}: {
  items: AdminProductRow[];
  isTrash: boolean;
  onDetail: (row: AdminProductRow) => void;
  onEdit: (row: AdminProductRow) => void;
  onTogglePublish: (row: AdminProductRow) => void;
  onTrash: (row: AdminProductRow, force: boolean) => void;
  onRestore: (row: AdminProductRow) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Tidak ada produk pada filter ini.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Foto</TableHead>
            <TableHead>Produk</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Diperbarui</TableHead>
            <TableHead className="w-40 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                {row.thumbUrl ? (
                  <img src={row.thumbUrl} alt={row.name} className="size-10 rounded object-cover" />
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
                  {row.name}
                </button>
                <p className="text-xs text-muted-foreground">/{row.slug}</p>
              </TableCell>
              <TableCell className="text-muted-foreground">{row.categoryName ?? "—"}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Badge variant={row.status === "published" ? "default" : "outline"}>
                    {row.status === "published" ? "Terbit" : "Draft"}
                  </Badge>
                  {row.isFeatured && <Badge variant="secondary">Unggulan</Badge>}
                </div>
              </TableCell>
              <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                {new Date(row.updatedAt).toLocaleDateString("id-ID")}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {isTrash ? (
                    <>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Pulihkan ${row.name}`}
                        onClick={() => onRestore(row)}
                      >
                        <IconRestore className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Hapus permanen ${row.name}`}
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
                        aria-label={`Detail ${row.name}`}
                        onClick={() => onDetail(row)}
                      >
                        <IconEye className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={`Edit ${row.name}`}
                        onClick={() => onEdit(row)}
                      >
                        <IconEdit className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="ghost"
                        aria-label={row.status === "published" ? `Tarik ke draft ${row.name}` : `Terbitkan ${row.name}`}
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
                        aria-label={`Buang ${row.name}`}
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
