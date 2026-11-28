import { useEffect, useState } from "react";
import {
  IconClock,
  IconEdit,
  IconExternalLink,
  IconPhotoOff,
  IconStarFilled,
  IconWorld,
  IconWorldOff,
} from "@tabler/icons-react";
import { cn } from "cn";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import type { AdminArticleRow } from "./article-table";

export function ArticleDetailDialog({
  item,
  onClose,
  onEdit,
  onTogglePublish,
}: {
  item: AdminArticleRow | null;
  onClose: () => void;
  onEdit: (item: AdminArticleRow) => void;
  onTogglePublish?: (item: AdminArticleRow) => void;
}) {
  const [activeTab, setActiveTab] = useState<"body" | "seo">("body");

  useEffect(() => {
    setActiveTab("body");
  }, [item?.id]);

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden p-0 sm:max-w-4xl">
        {item && (
          <>
            <DialogHeader className="shrink-0 border-b border-border/80 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <DialogTitle className="text-lg">{item.title}</DialogTitle>
                <Badge variant={item.status === "published" ? "secondary" : "outline"}>
                  {item.status === "published" ? "Terbit" : "Draft"}
                </Badge>
                {item.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    <IconStarFilled className="size-3" />
                    Sorotan
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{item.categoryName ?? "Tanpa kategori"}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <IconClock className="size-3.5" />
                  {item.readingMinutes} menit baca
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">/articles/{item.slug}</span>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="flex flex-col gap-5">
                {item.thumbUrl ? (
                  <div className="overflow-hidden rounded-lg border border-border/80 bg-muted/40">
                    <img
                      src={item.thumbUrl}
                      alt={item.title}
                      className="aspect-[16/9] max-h-80 w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-36 flex-col items-center justify-center gap-1.5 rounded-lg border border-border/80 bg-muted/35 text-muted-foreground">
                    <IconPhotoOff className="size-6 opacity-60" />
                    <span className="text-xs">Belum ada cover artikel</span>
                  </div>
                )}

                {item.excerptPlain && (
                  <div className="rounded-lg border border-border/70 bg-card px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                    <span className="font-medium text-foreground">Ringkasan: </span>
                    {item.excerptPlain}
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-1 border-b border-border/80">
                    <button
                      type="button"
                      onClick={() => setActiveTab("body")}
                      className={cn(
                        "cursor-pointer border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                        activeTab === "body"
                          ? "border-primary text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Isi Artikel
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("seo")}
                      className={cn(
                        "cursor-pointer border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                        activeTab === "seo"
                          ? "border-primary text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      SEO &amp; Metadata
                    </button>
                  </div>

                  {activeTab === "body" && (
                    <div className="min-h-24 text-sm leading-relaxed">
                      {item.bodyHtml ? (
                        <div
                          className="prose max-w-none"
                          dangerouslySetInnerHTML={{ __html: item.bodyHtml }}
                        />
                      ) : (
                        <p className="text-xs text-muted-foreground">Belum ada isi artikel.</p>
                      )}
                    </div>
                  )}

                  {activeTab === "seo" && (
                    <div className="grid gap-2.5 rounded-lg border border-border/70 bg-muted/20 p-3.5 text-xs">
                      <div>
                        <span className="text-muted-foreground">SEO Title: </span>
                        <span className="font-medium text-foreground">
                          {item.seoTitle || item.title}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">SEO Description: </span>
                        <span className="text-foreground/90">
                          {item.seoDescription || item.excerptPlain || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Diperbarui: </span>
                        <span className="tabular-nums text-foreground">
                          {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border/80 bg-background px-6 py-3">
              {onTogglePublish && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onTogglePublish(item);
                    onClose();
                  }}
                >
                  {item.status === "published" ? (
                    <>
                      <IconWorldOff data-icon="inline-start" className="size-4" />
                      Tarik ke Draft
                    </>
                  ) : (
                    <>
                      <IconWorld data-icon="inline-start" className="size-4" />
                      Terbitkan
                    </>
                  )}
                </Button>
              )}

              {item.status === "published" && (
                <a
                  href={`/articles/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border px-2.5 text-[0.8rem] font-medium hover:bg-muted dark:border-input dark:bg-input/30"
                >
                  <IconExternalLink className="size-3.5" />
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
                <IconEdit data-icon="inline-start" className="size-4" />
                Edit Artikel
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
