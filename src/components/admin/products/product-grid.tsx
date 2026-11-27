import { IconEdit, IconEye, IconRestore, IconTrash } from "@tabler/icons-react";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import type { AdminProductRow } from "./product-table";

export function ProductGrid({
  items,
  isTrash,
  onDetail,
  onEdit,
  onTrash,
  onRestore,
}: {
  items: AdminProductRow[];
  isTrash: boolean;
  onDetail: (row: AdminProductRow) => void;
  onEdit: (row: AdminProductRow) => void;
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((row) => (
        <div key={row.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div className="aspect-[4/3] bg-muted">
            {row.thumbUrl ? (
              <img src={row.thumbUrl} alt={row.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                Tanpa foto
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-muted-foreground">{row.categoryName ?? "—"}</p>
              <Badge variant={row.status === "published" ? "default" : "outline"}>
                {row.status === "published" ? "Terbit" : "Draft"}
              </Badge>
            </div>
            <h3 className="font-medium">{row.name}</h3>
            {row.shortDescriptionPlain && (
              <p className="line-clamp-2 text-xs text-muted-foreground">
                {row.shortDescriptionPlain}
              </p>
            )}
            <div className="mt-auto flex items-center justify-end gap-1 pt-2">
              {isTrash ? (
                <>
                  <Button type="button" size="xs" variant="outline" onClick={() => onRestore(row)}>
                    <IconRestore className="size-3.5" />
                    Pulihkan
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
                    aria-label={`Buang ${row.name}`}
                    onClick={() => onTrash(row, false)}
                  >
                    <IconTrash className="size-4 text-destructive" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
