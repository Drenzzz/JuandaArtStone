import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPatch, apiPost } from "../../../lib/api-client";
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
      setDraftGallery([]);
    }
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) catItems[c.id] = c.name;

  const saveMutation = useMutation({
    mutationFn: () => {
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
        return apiPatch(`/api/v1/admin/projects/${editing.id}`, basePayload);
      }
      return apiPost("/api/v1/admin/projects", {
        ...basePayload,
        gallery: draftGallery.map((g) => ({
          mediaId: g.mediaId,
          altText: g.altText,
          isPrimary: g.isPrimary,
        })),
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      toast.success(editing ? "Proyek diperbarui." : "Draft proyek dibuat.");
    },
    onError: (err: Error) => setErrMsg(err.message),
  });

  function requestClose(nextOpen: boolean) {
    if (!nextOpen && dirty) {
      setDiscardConfirm(true);
      return;
    }
    onOpenChange(nextOpen);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden p-0 sm:max-w-[calc(100%-4rem)]">
          <DialogHeader className="shrink-0 border-b border-border px-6 py-4">
            <DialogTitle>{editing ? `Edit Proyek: ${editing.title}` : "Tambah Proyek Portofolio"}</DialogTitle>
          </DialogHeader>

          <form
            id="portfolio-form"
            onSubmit={(e) => {
              e.preventDefault();
              setErrMsg("");
              saveMutation.mutate();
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
                      className="text-xs font-medium text-primary hover:underline"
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
                      <SelectValue />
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
                    minHeightClass="min-h-48"
                    onChange={(html) => {
                      setDescriptionHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <div className="rounded-lg border border-border p-4">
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

                <div className="grid gap-3 rounded-lg border border-border p-4">
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={isFeatured}
                      onCheckedChange={(v) => {
                        setIsFeatured(Boolean(v));
                        setDirty(true);
                      }}
                    />
                    <span>Tampilkan sebagai proyek unggulan</span>
                  </label>
                  <div className="grid gap-1">
                    <Label htmlFor="proj-seo-t">SEO Title (opsional)</Label>
                    <Input
                      id="proj-seo-t"
                      value={seoTitle}
                      onChange={(e) => {
                        setSeoTitle(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="proj-seo-d">SEO Description (opsional)</Label>
                    <textarea
                      id="proj-seo-d"
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => {
                        setSeoDescription(e.target.value);
                        setDirty(true);
                      }}
                      className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>

          <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border bg-background px-6 py-3">
            <Button type="button" variant="outline" onClick={() => requestClose(false)}>
              Batal
            </Button>
            <Button type="submit" form="portfolio-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan sebagai Draft"}
            </Button>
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
