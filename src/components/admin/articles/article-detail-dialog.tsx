import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import type { AdminArticleRow } from "./article-table";

export function ArticleDetailDialog({
  item,
  onClose,
  onEdit,
}: {
  item: AdminArticleRow | null;
  onClose: () => void;
  onEdit: (item: AdminArticleRow) => void;
}) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        {item && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <DialogTitle>{item.title}</DialogTitle>
                <Badge variant={item.status === "published" ? "default" : "outline"}>
                  {item.status === "published" ? "Terbit" : "Draft"}
                </Badge>
              </div>
            </DialogHeader>
            <div className="flex flex-col gap-4 text-sm">
              {item.thumbUrl && (
                <img
                  src={item.thumbUrl}
                  alt={item.title}
                  className="aspect-[16/10] w-full rounded-md object-cover"
                />
              )}
              <p className="text-xs text-muted-foreground">
                {item.categoryName ?? "—"} · {item.readingMinutes} menit baca · /{item.slug}
              </p>
              {item.excerptPlain && <p className="text-muted-foreground">{item.excerptPlain}</p>}
              {item.bodyHtml && (
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                />
              )}
            </div>
            <DialogFooter>
              {item.status === "published" && (
                <a
                  href={`/articles/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-xs font-medium hover:bg-muted"
                >
                  Lihat di Publik
                </a>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
              >
                Edit Artikel
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
