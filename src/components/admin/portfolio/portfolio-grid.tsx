import { IconEdit, IconEye, IconRestore, IconTrash } from "@tabler/icons-react";
import { t } from "../../../lib/messages/id";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import type { AdminProjectRow } from "./portfolio-table";

export function PortfolioGrid({
  items,
  isTrash,
  selectedIds,
  onToggleSelect,
  onDetail,
  onEdit,
  onTrash,
  onRestore,
}: {
  items: AdminProjectRow[];
  isTrash: boolean;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onDetail: (row: AdminProjectRow) => void;
  onEdit: (row: AdminProjectRow) => void;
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

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((row) => (
        <div key={row.id} className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div className="relative aspect-[16/10] bg-muted">
            {onToggleSelect && (
              <div className="absolute top-2.5 left-2.5 z-10 rounded bg-background/85 p-1 backdrop-blur-xs">
                <Checkbox
                  checked={Boolean(selectedIds?.has(row.id))}
                  onCheckedChange={() => onToggleSelect(row.id)}
                  aria-label={`Pilih ${row.title}`}
                />
              </div>
            )}
            {row.thumbUrl ? (
              <img src={row.thumbUrl} alt={row.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                Tanpa foto
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {row.categoryName ?? "—"} · {t(`scope.${row.scope}`)}
              </p>
              <Badge variant={row.status === "published" ? "default" : "outline"}>
                {row.status === "published" ? "Terbit" : "Draft"}
              </Badge>
            </div>
            <h3 className="font-medium">{row.title}</h3>
            {(row.location || row.year) && (
              <p className="text-xs text-muted-foreground tabular-nums">
                {row.location} {row.year ? `· ${row.year}` : ""}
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
                    aria-label={`Buang ${row.title}`}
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
