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
import type { AdminArticleRow } from "./article-table";

export function ArticleActionsMenu({
  row,
  isTrash,
  onDetail,
  onEdit,
  onTogglePublish,
  onTrash,
  onRestore,
}: {
  row: AdminArticleRow;
  isTrash: boolean;
  onDetail: (row: AdminArticleRow) => void;
  onEdit: (row: AdminArticleRow) => void;
  onTogglePublish: (row: AdminArticleRow) => void;
  onTrash: (row: AdminArticleRow, force: boolean) => void;
  onRestore: (row: AdminArticleRow) => void;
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
              <span>Edit Artikel</span>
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
                  <span>Terbitkan Artikel</span>
                </>
              )}
            </DropdownMenuItem>
            {row.status === "published" && (
              <DropdownMenuItem
                render={
                  <a href={`/articles/${row.slug}`} target="_blank" rel="noopener noreferrer" />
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
