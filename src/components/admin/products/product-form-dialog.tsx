import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import type { CategoryRow } from "../categories/category-manager";
import { ConfirmationDialog } from "../confirmation-dialog";
import { RichTextEditor } from "../editor/rich-text-editor";
import { DraftGalleryManager, type DraftGalleryItem } from "../media/draft-gallery-manager";
import { GalleryManager } from "../media/gallery-manager";
import type { AdminProductRow } from "./product-table";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ProductFormDialog({
  open,
  onOpenChange,
  editing,
  categories,
  onOpenCategoryManager,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AdminProductRow | null;
  categories: CategoryRow[];
  onOpenCategoryManager: () => void;
}) {
  const qc = useQueryClient();
  const activeCategories = categories.filter((c) => c.isActive && !c.deletedAt);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortHtml, setShortHtml] = useState("");
  const [descHtml, setDescHtml] = useState("");
  const [usageHtml, setUsageHtml] = useState("");
  const [materialType, setMaterialType] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [thickness, setThickness] = useState("");
  const [finish, setFinish] = useState("");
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
      setName(editing.name);
      setSlug(editing.slug);
      setCategoryId(editing.categoryId);
      setShortHtml(editing.shortDescriptionHtml ?? "");
      setDescHtml(editing.descriptionHtml ?? "");
      setUsageHtml(editing.usageHtml ?? "");
      setMaterialType(editing.materialType ?? "");
      setColor(editing.color ?? "");
      setSize(editing.size ?? "");
      setThickness(editing.thickness ?? "");
      setFinish(editing.finish ?? "");
      setIsFeatured(editing.isFeatured);
      setSeoTitle(editing.seoTitle ?? "");
      setSeoDescription(editing.seoDescription ?? "");
    } else {
      setName("");
      setSlug("");
      setCategoryId(activeCategories[0]?.id ?? "");
      setShortHtml("");
      setDescHtml("");
      setUsageHtml("");
      setMaterialType("");
      setColor("");
      setSize("");
      setThickness("");
      setFinish("");
      setIsFeatured(false);
      setSeoTitle("");
      setSeoDescription("");
      setDraftGallery([]);
    }
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) {
    catItems[c.id] = c.name;
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const basePayload = {
        categoryId,
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        shortDescriptionHtml: shortHtml || null,
        descriptionHtml: descHtml || null,
        usageHtml: usageHtml || null,
        materialType: materialType.trim() || null,
        color: color.trim() || null,
        size: size.trim() || null,
        thickness: thickness.trim() || null,
        finish: finish.trim() || null,
        isFeatured,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
      };
      if (editing) {
        return apiPatch(`/api/v1/admin/products/${editing.id}`, basePayload);
      }
      return apiPost("/api/v1/admin/products", {
        ...basePayload,
        gallery: draftGallery.map((g) => ({
          mediaId: g.mediaId,
          altText: g.altText,
          isPrimary: g.isPrimary,
        })),
      });
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "products"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      toast.success(editing ? "Produk diperbarui." : "Draft produk dibuat.");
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
            <DialogTitle>{editing ? `Edit Produk: ${editing.name}` : "Tambah Produk Baru"}</DialogTitle>
          </DialogHeader>

          <form
            id="product-form"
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
                    <Label htmlFor="prod-name">Nama Produk</Label>
                    <Input
                      id="prod-name"
                      value={name}
                      onChange={(e) => {
                        const v = e.target.value;
                        setName(v);
                        if (!editing) setSlug(slugify(v));
                        setDirty(true);
                      }}
                      required
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-slug">Slug URL</Label>
                    <Input
                      id="prod-slug"
                      value={slug}
                      onChange={(e) => {
                        setSlug(slugify(e.target.value));
                        setDirty(true);
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between">
                    <Label>Kategori</Label>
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
                  <Label>Deskripsi Singkat (maks 160 karakter plain untuk card &amp; SEO)</Label>
                  <RichTextEditor
                    value={shortHtml}
                    minHeightClass="min-h-24"
                    onChange={(html) => {
                      setShortHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label>Deskripsi Lengkap</Label>
                  <RichTextEditor
                    value={descHtml}
                    minHeightClass="min-h-40"
                    onChange={(html) => {
                      setDescHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label>Panduan Penggunaan (opsional)</Label>
                  <RichTextEditor
                    value={usageHtml}
                    minHeightClass="min-h-24"
                    onChange={(html) => {
                      setUsageHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <div className="rounded-lg border border-border p-4">
                  {editing ? (
                    <GalleryManager kind="products" entityId={editing.id} />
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
                  <h3 className="text-sm font-semibold">Spesifikasi Batu (Opsional)</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1">
                      <Label htmlFor="sp-mat">Jenis Material</Label>
                      <Input
                        id="sp-mat"
                        value={materialType}
                        onChange={(e) => {
                          setMaterialType(e.target.value);
                          setDirty(true);
                        }}
                      />
                    </div>
                    <div className="grid gap-1">
                      <Label htmlFor="sp-color">Warna</Label>
                      <Input
                        id="sp-color"
                        value={color}
                        onChange={(e) => {
                          setColor(e.target.value);
                          setDirty(true);
                        }}
                      />
                    </div>
                    <div className="grid gap-1">
                      <Label htmlFor="sp-size">Ukuran</Label>
                      <Input
                        id="sp-size"
                        value={size}
                        onChange={(e) => {
                          setSize(e.target.value);
                          setDirty(true);
                        }}
                      />
                    </div>
                    <div className="grid gap-1">
                      <Label htmlFor="sp-thick">Ketebalan</Label>
                      <Input
                        id="sp-thick"
                        value={thickness}
                        onChange={(e) => {
                          setThickness(e.target.value);
                          setDirty(true);
                        }}
                      />
                    </div>
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="sp-finish">Finishing</Label>
                    <Input
                      id="sp-finish"
                      value={finish}
                      onChange={(e) => {
                        setFinish(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <label className="mt-1 flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={isFeatured}
                      onCheckedChange={(v) => {
                        setIsFeatured(Boolean(v));
                        setDirty(true);
                      }}
                    />
                    <span>Tampilkan di Produk Unggulan Homepage (maks 4)</span>
                  </label>
                </div>

                <div className="grid gap-3 rounded-lg border border-border p-4">
                  <h3 className="text-sm font-semibold">SEO (Opsional)</h3>
                  <div className="grid gap-1">
                    <Label htmlFor="seo-t">SEO Title</Label>
                    <Input
                      id="seo-t"
                      value={seoTitle}
                      onChange={(e) => {
                        setSeoTitle(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="seo-d">SEO Description</Label>
                    <textarea
                      id="seo-d"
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
            <Button type="submit" form="product-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan sebagai Draft"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={discardConfirm}
        onOpenChange={setDiscardConfirm}
        title="Buang Perubahan?"
        description="Ada perubahan yang belum disimpan. Yakin ingin menutup formulir?"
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
