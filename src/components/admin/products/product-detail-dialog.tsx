import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { AdminProductRow } from "./product-table";

export function ProductDetailDialog({
  item,
  onClose,
  onEdit,
}: {
  item: AdminProductRow | null;
  onClose: () => void;
  onEdit: (item: AdminProductRow) => void;
}) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        {item && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <DialogTitle>{item.name}</DialogTitle>
                <Badge variant={item.status === "published" ? "default" : "outline"}>
                  {item.status === "published" ? "Terbit" : "Draft"}
                </Badge>
              </div>
            </DialogHeader>

            <div className="flex flex-col gap-4 text-sm">
              {item.thumbUrl && (
                <img
                  src={item.thumbUrl}
                  alt={item.name}
                  className="aspect-[16/10] w-full rounded-md object-cover"
                />
              )}
              <div className="grid grid-cols-2 gap-2 rounded-md border border-border p-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Kategori: </span>
                  <span className="font-medium">{item.categoryName ?? "—"}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Slug: </span>
                  <span className="font-medium">/{item.slug}</span>
                </div>
                {item.materialType && (
                  <div>
                    <span className="text-muted-foreground">Material: </span>
                    <span className="font-medium">{item.materialType}</span>
                  </div>
                )}
                {item.finish && (
                  <div>
                    <span className="text-muted-foreground">Finishing: </span>
                    <span className="font-medium">{item.finish}</span>
                  </div>
                )}
                {item.size && (
                  <div>
                    <span className="text-muted-foreground">Ukuran: </span>
                    <span className="font-medium">{item.size}</span>
                  </div>
                )}
                {item.thickness && (
                  <div>
                    <span className="text-muted-foreground">Ketebalan: </span>
                    <span className="font-medium">{item.thickness}</span>
                  </div>
                )}
              </div>

              {item.descriptionHtml && (
                <div
                  className="prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: item.descriptionHtml }}
                />
              )}
            </div>

            <DialogFooter>
              {item.status === "published" && (
                <a
                  href={`/catalog/${item.slug}`}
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
                Edit Produk
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
