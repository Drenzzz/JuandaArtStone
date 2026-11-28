import { useEffect, useState } from "react";
import {
  IconEdit,
  IconExternalLink,
  IconPhotoOff,
  IconStarFilled,
  IconWorld,
  IconWorldOff,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { apiGet } from "../../../lib/api-client";
import { t } from "../../../lib/messages/id";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import type { GalleryImageRow } from "../media/gallery-manager";
import type { AdminProjectRow } from "./portfolio-table";

export function PortfolioDetailDialog({
  item,
  onClose,
  onEdit,
  onTogglePublish,
}: {
  item: AdminProjectRow | null;
  onClose: () => void;
  onEdit: (item: AdminProjectRow) => void;
  onTogglePublish?: (item: AdminProjectRow) => void;
}) {
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"desc" | "seo">("desc");

  const { data: gallery = [] } = useQuery({
    queryKey: ["admin", "projects", item?.id, "images"],
    queryFn: () => apiGet<GalleryImageRow[]>(`/api/v1/admin/projects/${item!.id}/images`),
    enabled: Boolean(item?.id),
  });

  useEffect(() => {
    setActiveImageUrl(null);
    setActiveTab("desc");
  }, [item?.id]);

  const previewUrl = activeImageUrl || gallery[0]?.url || item?.thumbUrl || null;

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
                    Unggulan
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {item.categoryName ?? "Tanpa kategori"} ·{" "}
                <span className="font-mono">/portfolio/{item.slug}</span>
              </p>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="flex flex-col gap-3 lg:col-span-5">
                  <div className="aspect-[16/10] overflow-hidden rounded-lg border border-border/80 bg-muted/50">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                        <IconPhotoOff className="size-6 opacity-60" />
                        <span className="text-xs">Belum ada foto galeri</span>
                      </div>
                    )}
                  </div>

                  {gallery.length > 1 && (
                    <div className="grid grid-cols-5 gap-2">
                      {gallery.map((img) => {
                        const isSelected = previewUrl === img.url;
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => setActiveImageUrl(img.url)}
                            aria-label={img.altText || "Pilih foto"}
                            className={cn(
                              "aspect-square cursor-pointer overflow-hidden rounded-md border bg-muted transition-opacity",
                              isSelected
                                ? "border-primary ring-1 ring-primary"
                                : "border-border/70 opacity-75 hover:opacity-100",
                            )}
                          >
                            <img
                              src={img.thumbUrl}
                              alt={img.altText || item.title}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-4 lg:col-span-7">
                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-border/80 bg-muted/25 p-3.5 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-muted-foreground">Kategori</span>
                      <p className="mt-0.5 font-medium text-foreground">
                        {item.categoryName || "—"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Lingkup</span>
                      <p className="mt-0.5 font-medium text-foreground">{t(`scope.${item.scope}`)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Lokasi</span>
                      <p className="mt-0.5 font-medium text-foreground">{item.location || "—"}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Tahun</span>
                      <p className="mt-0.5 font-medium tabular-nums text-foreground">
                        {item.year ?? "—"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Galeri</span>
                      <p className="mt-0.5 font-medium tabular-nums text-foreground">
                        {gallery.length || item.imageCount} foto
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Diperbarui</span>
                      <p className="mt-0.5 font-medium tabular-nums text-foreground">
                        {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-1 border-b border-border/80">
                      <button
                        type="button"
                        onClick={() => setActiveTab("desc")}
                        className={cn(
                          "cursor-pointer border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                          activeTab === "desc"
                            ? "border-primary text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                      >
                        Deskripsi Proyek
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

                    {activeTab === "desc" && (
                      <div className="min-h-24 text-sm leading-relaxed">
                        {item.descriptionHtml ? (
                          <div
                            className="prose prose-sm max-w-none dark:prose-invert"
                            dangerouslySetInnerHTML={{ __html: item.descriptionHtml }}
                          />
                        ) : (
                          <p className="text-xs text-muted-foreground">Belum ada deskripsi proyek.</p>
                        )}
                      </div>
                    )}

                    {activeTab === "seo" && (
                      <div className="space-y-2 rounded-lg border border-border/70 bg-muted/20 p-3 text-xs">
                        <div>
                          <span className="text-muted-foreground">SEO Title: </span>
                          <span className="font-medium text-foreground">
                            {item.seoTitle || item.title}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">SEO Description: </span>
                          <span className="text-foreground/90">
                            {item.seoDescription || "—"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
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
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a
                      href={`/portfolio/${item.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  <IconExternalLink data-icon="inline-start" className="size-4" />
                  Lihat di Publik
                </Button>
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
                Edit Proyek
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
