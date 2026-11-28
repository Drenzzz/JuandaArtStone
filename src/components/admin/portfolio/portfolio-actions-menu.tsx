import {
  IconDotsVertical,
  IconEdit,
  IconExternalLink,
  IconEye,
  IconRestore,
  IconTrash,
  IconWorld,
  IconWorldOff,
} from "@tabler/icons-react";
import { Button } from "../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu";
import type { AdminProjectRow } from "./portfolio-table";

export function PortfolioActionsMenu({
  row,
  isTrash,
  onDetail,
  onEdit,
  onTogglePublish,
  onTrash,
  onRestore,
}: {
  row: AdminProjectRow;
  isTrash: boolean;
  onDetail: (row: AdminProjectRow) => void;
  onEdit: (row: AdminProjectRow) => void;
  onTogglePublish: (row: AdminProjectRow) => void;
  onTrash: (row: AdminProjectRow, force: boolean) => void;
  onRestore: (row: AdminProjectRow) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Aksi untuk ${row.title}`}
            className="cursor-pointer text-muted-foreground hover:text-foreground"
          />
        }
      >
        <IconDotsVertical className="size-4" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-52">
        {isTrash ? (
          <>
            <DropdownMenuItem onClick={() => onRestore(row)}>
              <IconRestore className="size-4" />
              <span>Pulihkan ke Draft</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onTrash(row, true)}
              className="text-destructive!"
            >
              <IconTrash className="size-4" />
              <span>Hapus Permanen</span>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem onClick={() => onDetail(row)}>
              <IconEye className="size-4" />
              <span>Lihat Detail</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(row)}>
              <IconEdit className="size-4" />
              <span>Edit Proyek</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onTogglePublish(row)}>
              {row.status === "published" ? (
                <>
                  <IconWorldOff className="size-4" />
                  <span>Tarik ke Draft</span>
                </>
              ) : (
                <>
                  <IconWorld className="size-4" />
                  <span>Terbitkan Proyek</span>
                </>
              )}
            </DropdownMenuItem>
            {row.status === "published" && (
              <DropdownMenuItem
                render={
                  <a href={`/portfolio/${row.slug}`} target="_blank" rel="noopener noreferrer" />
                }
              >
                <IconExternalLink className="size-4" />
                <span>Lihat di Publik</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onTrash(row, false)}
              className="text-destructive!"
            >
              <IconTrash className="size-4" />
              <span>Hapus Sementara</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
