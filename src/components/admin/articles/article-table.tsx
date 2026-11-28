import { IconEdit, IconEye, IconRestore, IconTrash, IconWorld, IconWorldOff } from "@tabler/icons-react";
import { Badge } from "../../ui/badge";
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

export interface AdminArticleRow {
  id: string;
  categoryId: string;
  categoryName: string | null;
  coverMediaId: string | null;
  title: string;
  slug: string;
  excerptPlain: string | null;
  bodyHtml: string | null;
  readingMinutes: number;
  status: "draft" | "published";
  isFeatured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  thumbUrl: string | null;
  deletedAt?: string | null;
  updatedAt: string;
}

export function ArticleTable({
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
  items: AdminArticleRow[];
  isTrash: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onDetail: (row: AdminArticleRow) => void;
  onEdit: (row: AdminArticleRow) => void;
  onTogglePublish: (row: AdminArticleRow) => void;
  onTrash: (row: AdminArticleRow, force: boolean) => void;
  onRestore: (row: AdminArticleRow) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Tidak ada artikel pada filter ini.
      </div>
    );
  }

  const allSelected = items.length > 0 && items.every((item) => selectedIds.has(item.id));

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onToggleSelectAll}
                aria-label="Pilih semua artikel di halaman ini"
              />
            </TableHead>
            <TableHead className="w-16">Cover</TableHead>
            <TableHead>Judul</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead className="text-right">Baca</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-40 text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id} data-state={selectedIds.has(row.id) ? "selected" : undefined}>
              <TableCell>
                <Checkbox
                  checked={selectedIds.has(row.id)}
                  onCheckedChange={() => onToggleSelect(row.id)}
                  aria-label={`Pilih ${row.title}`}
                />
              </TableCell>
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
              <TableCell className="text-muted-foreground">{row.categoryName ?? "—"}</TableCell>
              <TableCell className="text-right text-xs text-muted-foreground tabular-nums">
                {row.readingMinutes} mnt
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <Badge variant={row.status === "published" ? "default" : "outline"}>
                    {row.status === "published" ? "Terbit" : "Draft"}
                  </Badge>
                  {row.isFeatured && <Badge variant="secondary">Sorotan</Badge>}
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
