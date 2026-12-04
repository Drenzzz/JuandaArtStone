import { useEffect, useState } from "react";
import { IconChevronDown, IconWorld } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { apiPatch, apiPost, formatApiError } from "../../../lib/api-client";
import { htmlToPlain } from "../../../lib/html";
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

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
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
  const [shortPlain, setShortPlain] = useState("");
  const [descHtml, setDescHtml] = useState("");
  const [usageHtml, setUsageHtml] = useState("");
  const [editorTab, setEditorTab] = useState<"desc" | "usage">("desc");
  const [materialType, setMaterialType] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [thickness, setThickness] = useState("");
  const [finish, setFinish] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);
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
      setShortPlain(
        editing.shortDescriptionPlain ||
          (editing.shortDescriptionHtml ? htmlToPlain(editing.shortDescriptionHtml) : ""),
      );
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
      setSeoOpen(Boolean(editing.seoTitle || editing.seoDescription));
    } else {
      setName("");
      setSlug("");
      setCategoryId(activeCategories[0]?.id ?? "");
      setShortPlain("");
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
      setSeoOpen(false);
      setDraftGallery([]);
    }
    setEditorTab("desc");
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) {
    catItems[c.id] = c.name;
  }

  const saveMutation = useMutation({
    mutationFn: async (publishAfterCreate: boolean) => {
      const trimmedShort = shortPlain.trim();
      const shortDescriptionHtml = trimmedShort ? `<p>${escapeHtml(trimmedShort)}</p>` : null;
      const basePayload = {
        categoryId,
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        shortDescriptionHtml,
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
      const created = await apiPost<{ id: string }>("/api/v1/admin/products", {
        ...basePayload,
        gallery: draftGallery.map((g) => ({
          mediaId: g.mediaId,
          altText: g.altText,
          isPrimary: g.isPrimary,
        })),
      });
      if (publishAfterCreate && created?.id) {
        await apiPatch(`/api/v1/admin/products/${created.id}/status`, { status: "published" });
      }
      return created;
    },
    onSuccess: (_data, publishAfterCreate) => {
      void qc.invalidateQueries({ queryKey: ["admin", "products"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      toast.success(
        editing
          ? "Produk diperbarui."
          : publishAfterCreate
            ? "Produk dibuat dan diterbitkan."
            : "Draft produk disimpan.",
      );
    },
    onError: (err: Error) => setErrMsg(formatApiError(err)),
  });

  function submitForm(publishAfterCreate: boolean) {
    setErrMsg("");
    if (!categoryId) {
      setErrMsg("Kategori produk wajib dipilih. Jika belum ada, klik Kelola Kategori.");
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

  const hasUsage = Boolean(usageHtml && htmlToPlain(usageHtml).length > 0);
  const textareaClass =
    "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden p-0 sm:max-w-[calc(100%-4rem)]">
          <DialogHeader className="shrink-0 border-b border-border/80 px-6 py-4">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <DialogTitle>
                {editing ? `Edit Produk: ${editing.name}` : "Tambah Produk Baru"}
              </DialogTitle>
              {dirty && (
                <span className="rounded bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">
                  Belum disimpan
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              /catalog/{slug || "slug-produk"}
            </p>
          </DialogHeader>

          <form
            id="product-form"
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

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <div className="grid gap-4 rounded-xl border border-border/80 bg-card/50 p-4">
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
                        placeholder="Contoh: Batu Andesit Bakar"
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
                        placeholder="batu-andesit-bakar"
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
                        <SelectValue placeholder="Pilih kategori produk..." />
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
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="prod-short">Ringkasan Singkat</Label>
                      <span
                        className={cn(
                          "text-[11px] tabular-nums",
                          shortPlain.length > 160 ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        {shortPlain.length}/160
                      </span>
                    </div>
                    <textarea
                      id="prod-short"
                      rows={2}
                      maxLength={160}
                      value={shortPlain}
                      onChange={(e) => {
                        setShortPlain(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Ringkasan 1–2 kalimat untuk kartu katalog & pratinjau Google..."
                      className={textareaClass}
                    />
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-border/80 bg-card/50">
                  <div className="flex items-center gap-1 border-b border-border/80 px-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditorTab("desc")}
                      className={cn(
                        "cursor-pointer border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                        editorTab === "desc"
                          ? "border-primary text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      Deskripsi Lengkap
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab("usage")}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                        editorTab === "usage"
                          ? "border-primary text-foreground"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span>Panduan Penggunaan</span>
                      {hasUsage && (
                        <span className="rounded bg-primary/15 px-1 text-[10px] text-primary">
                          Terisi
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="p-4">
                    {editorTab === "desc" ? (
                      <RichTextEditor
                        value={descHtml}
                        minHeightClass="min-h-52"
                        onChange={(html) => {
                          setDescHtml(html);
                          setDirty(true);
                        }}
                      />
                    ) : (
                      <RichTextEditor
                        value={usageHtml}
                        minHeightClass="min-h-52"
                        onChange={(html) => {
                          setUsageHtml(html);
                          setDirty(true);
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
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

                <div className="grid gap-3 rounded-xl border border-border/80 bg-card/50 p-4">
                  <h3 className="text-sm font-semibold">Spesifikasi Batu (Opsional)</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1">
                      <Label htmlFor="sp-mat">Jenis Material</Label>
                      <Input
                        id="sp-mat"
                        value={materialType}
                        placeholder="Andesit / Marmer"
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
                        placeholder="Abu-abu gelap"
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
                        placeholder="30×60 cm"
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
                        placeholder="1.5 cm"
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
                      placeholder="Bakar / Poles / Rata Alam"
                      onChange={(e) => {
                        setFinish(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <label className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm">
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
                        <Label htmlFor="seo-t">SEO Title</Label>
                        <Input
                          id="seo-t"
                          value={seoTitle}
                          placeholder={name || "Judul halaman di Google"}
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
                          placeholder={shortPlain || "Deskripsi singkat untuk hasil pencarian..."}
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
              <Button type="submit" form="product-form" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            ) : (
              <>
                <Button type="submit" form="product-form" variant="outline" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Menyimpan..." : "Simpan sebagai Draft"}
                </Button>
                <Button
                  type="button"
                  disabled={saveMutation.isPending || !name.trim() || !slug.trim()}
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
