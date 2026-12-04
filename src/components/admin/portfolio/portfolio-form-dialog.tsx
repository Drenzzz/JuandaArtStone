import { useEffect, useState } from "react";
import { IconChevronDown, IconWorld } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { apiPatch, apiPost, formatApiError } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import type { CategoryRow } from "../categories/category-manager";
import { ConfirmationDialog } from "../confirmation-dialog";
import { RichTextEditor } from "../editor/rich-text-editor";
import { DraftGalleryManager, type DraftGalleryItem } from "../media/draft-gallery-manager";
import { GalleryManager } from "../media/gallery-manager";
import type { AdminProjectRow } from "./portfolio-table";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const SCOPE_ITEMS = {
  facade: "Fasad",
  floor: "Lantai",
  pool: "Kolam",
  other: "Lainnya",
};

export function PortfolioFormDialog({
  open,
  onOpenChange,
  editing,
  categories,
  onOpenCategoryManager,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AdminProjectRow | null;
  categories: CategoryRow[];
  onOpenCategoryManager: () => void;
}) {
  const qc = useQueryClient();
  const activeCategories = categories.filter((c) => c.isActive && !c.deletedAt);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [descriptionHtml, setDescriptionHtml] = useState("");
  const [location, setLocation] = useState("");
  const [year, setYear] = useState("");
  const [scope, setScope] = useState<"facade" | "floor" | "pool" | "other">("other");
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoOpen, setSeoOpen] = useState(false);
  const [draftGallery, setDraftGallery] = useState<DraftGalleryItem[]>([]);
  const [dirty, setDirty] = useState(false);
  const [discardConfirm, setDiscardConfirm] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setSlug(editing.slug);
      setCategoryId(editing.categoryId);
      setDescriptionHtml(editing.descriptionHtml ?? "");
      setLocation(editing.location ?? "");
      setYear(editing.year ? String(editing.year) : "");
      setScope(editing.scope);
      setIsFeatured(editing.isFeatured);
      setSeoTitle(editing.seoTitle ?? "");
      setSeoDescription(editing.seoDescription ?? "");
      setSeoOpen(Boolean(editing.seoTitle || editing.seoDescription));
    } else {
      setTitle("");
      setSlug("");
      setCategoryId(activeCategories[0]?.id ?? "");
      setDescriptionHtml("");
      setLocation("");
      setYear("");
      setScope("other");
      setIsFeatured(false);
      setSeoTitle("");
      setSeoDescription("");
      setSeoOpen(false);
      setDraftGallery([]);
    }
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) catItems[c.id] = c.name;

  const saveMutation = useMutation({
    mutationFn: async (publishAfterCreate: boolean) => {
      const parsedYear = year.trim() ? Number.parseInt(year.trim(), 10) : null;
      const basePayload = {
        categoryId,
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        descriptionHtml: descriptionHtml || null,
        location: location.trim() || null,
        year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : null,
        scope,
        isFeatured,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
      };
      if (editing) {
        await apiPatch(`/api/v1/admin/projects/${editing.id}`, basePayload);
        return { published: false, publishWarning: "" };
      }
      const created = await apiPost<{ id: string }>("/api/v1/admin/projects", {
        ...basePayload,
        gallery: draftGallery.map((g) => ({
          mediaId: g.mediaId,
          altText: g.altText,
          isPrimary: g.isPrimary,
        })),
      });
      let published = false;
      let publishWarning = "";
      if (publishAfterCreate && created?.id) {
        try {
          await apiPatch(`/api/v1/admin/projects/${created.id}/status`, { status: "published" });
          published = true;
        } catch (err) {
          publishWarning = err instanceof Error ? err.message : "Belum memenuhi syarat terbit.";
        }
      }
      return { published, publishWarning };
    },
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      if (editing) {
        toast.success("Proyek diperbarui.");
      } else if (res.publishWarning) {
        toast.error(`Tersimpan sebagai draft, belum bisa terbit: ${res.publishWarning}`);
      } else if (res.published) {
        toast.success("Proyek dibuat dan diterbitkan.");
      } else {
        toast.success("Draft proyek disimpan.");
      }
    },
    onError: (err: Error) => setErrMsg(formatApiError(err)),
  });

  function submitForm(publishAfterCreate: boolean) {
    setErrMsg("");
    if (!categoryId) {
      setErrMsg("Kategori portofolio wajib dipilih. Jika belum ada, klik Kelola Kategori.");
      return;
    }
    saveMutation.mutate(publishAfterCreate);
  }

  function requestClose(nextOpen: boolean) {
    if (!nextOpen && dirty) {
      setDiscardConfirm(true);
      return;
    }
    onOpenChange(nextOpen);
  }

  const textareaClass =
    "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden p-0 sm:max-w-[calc(100%-4rem)]">
          <DialogHeader className="shrink-0 border-b border-border/80 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <DialogTitle>
                {editing ? `Edit Proyek: ${editing.title}` : "Tambah Proyek Portofolio"}
              </DialogTitle>
              {dirty && (
                <span className="rounded bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">
                  Belum disimpan
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              URL publik: <span className="font-mono">/portfolio/{slug || "slug-proyek"}</span>
            </p>
          </DialogHeader>

          <form
            id="portfolio-form"
            onSubmit={(e) => {
              e.preventDefault();
              submitForm(false);
            }}
            className="flex-1 overflow-y-auto px-6 py-5"
          >
            {errMsg && (
              <div role="alert" className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errMsg}
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="proj-title">Judul Proyek</Label>
                    <Input
                      id="proj-title"
                      value={title}
                      onChange={(e) => {
                        const v = e.target.value;
                        setTitle(v);
                        if (!editing) setSlug(slugify(v));
                        setDirty(true);
                      }}
                      placeholder="Contoh: Fasad Andesit Villa Kemang"
                      required
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="proj-slug">Slug URL</Label>
                    <Input
                      id="proj-slug"
                      value={slug}
                      onChange={(e) => {
                        setSlug(slugify(e.target.value));
                        setDirty(true);
                      }}
                      placeholder="fasad-andesit-villa-kemang"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="proj-loc">Lokasi</Label>
                    <Input
                      id="proj-loc"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Jakarta Selatan"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="proj-year">Tahun</Label>
                    <Input
                      id="proj-year"
                      type="number"
                      min={1980}
                      max={2100}
                      value={year}
                      onChange={(e) => {
                        setYear(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="2026"
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label>Lingkup</Label>
                    <Select
                      value={scope}
                      items={SCOPE_ITEMS}
                      onValueChange={(v) => {
                        if (v === "facade" || v === "floor" || v === "pool" || v === "other") {
                          setScope(v);
                          setDirty(true);
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="facade">Fasad</SelectItem>
                        <SelectItem value="floor">Lantai</SelectItem>
                        <SelectItem value="pool">Kolam</SelectItem>
                        <SelectItem value="other">Lainnya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Kategori Portofolio</Label>
                    <button
                      type="button"
                      onClick={onOpenCategoryManager}
                      className="cursor-pointer text-xs font-medium text-primary hover:underline"
                    >
                      Kelola Kategori
                    </button>
                  </div>
                  <Select
                    value={categoryId}
                    items={catItems}
                    onValueChange={(v) => {
                      if (v) {
                        setCategoryId(v);
                        setDirty(true);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih kategori portofolio..." />
                    </SelectTrigger>
                    <SelectContent>
                      {activeCategories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-1.5">
                  <Label>Deskripsi Proyek</Label>
                  <RichTextEditor
                    value={descriptionHtml}
                    minHeightClass="min-h-60"
                    onChange={(html) => {
                      setDescriptionHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
                  {editing ? (
                    <GalleryManager kind="projects" entityId={editing.id} />
                  ) : (
                    <DraftGalleryManager
                      items={draftGallery}
                      onChange={(next) => {
                        setDraftGallery(next);
                        setDirty(true);
                      }}
                    />
                  )}
                </div>

                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <Checkbox
                      checked={isFeatured}
                      onCheckedChange={(v) => {
                        setIsFeatured(Boolean(v));
                        setDirty(true);
                      }}
                    />
                    <span>Tampilkan sebagai proyek unggulan</span>
                  </label>
                </div>

                <div className="overflow-hidden rounded-xl border border-border/80 bg-card/50">
                  <button
                    type="button"
                    onClick={() => setSeoOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm font-semibold hover:bg-muted/40"
                  >
                    <span>Pengaturan SEO (Opsional)</span>
                    <IconChevronDown
                      className={cn(
                        "size-4 text-muted-foreground transition-transform",
                        seoOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {seoOpen && (
                    <div className="grid gap-3 border-t border-border/80 p-4">
                      <div className="grid gap-1">
                        <Label htmlFor="proj-seo-t">SEO Title</Label>
                        <Input
                          id="proj-seo-t"
                          value={seoTitle}
                          placeholder={title || "Judul proyek di Google"}
                          onChange={(e) => {
                            setSeoTitle(e.target.value);
                            setDirty(true);
                          }}
                        />
                      </div>
                      <div className="grid gap-1">
                        <Label htmlFor="proj-seo-d">SEO Description</Label>
                        <textarea
                          id="proj-seo-d"
                          rows={2}
                          value={seoDescription}
                          placeholder="Deskripsi singkat proyek untuk hasil pencarian..."
                          onChange={(e) => {
                            setSeoDescription(e.target.value);
                            setDirty(true);
                          }}
                          className={textareaClass}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </form>

          <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border/80 bg-background px-6 py-3">
            <Button type="button" variant="outline" onClick={() => requestClose(false)}>
              Batal
            </Button>
            {editing ? (
              <Button type="submit" form="portfolio-form" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            ) : (
              <>
                <Button type="submit" form="portfolio-form" variant="outline" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Menyimpan..." : "Simpan sebagai Draft"}
                </Button>
                <Button
                  type="button"
                  disabled={saveMutation.isPending || !title.trim() || !slug.trim()}
                  onClick={() => submitForm(true)}
                >
                  <IconWorld data-icon="inline-start" className="size-4" />
                  Simpan &amp; Terbitkan
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={discardConfirm}
        onOpenChange={setDiscardConfirm}
        title="Buang Perubahan?"
        description="Ada perubahan proyek yang belum disimpan. Yakin ingin menutup?"
        confirmLabel="Tutup & Buang"
        destructive
        onConfirm={() => {
          setDiscardConfirm(false);
          setDirty(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}
