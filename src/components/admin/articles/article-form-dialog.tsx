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
import { CoverPicker } from "../media/cover-picker";
import type { AdminArticleRow } from "./article-table";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ArticleFormDialog({
  open,
  onOpenChange,
  editing,
  categories,
  onOpenCategoryManager,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AdminArticleRow | null;
  categories: CategoryRow[];
  onOpenCategoryManager: () => void;
}) {
  const qc = useQueryClient();
  const activeCategories = categories.filter((c) => c.isActive && !c.deletedAt);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(null);
  const [excerptPlain, setExcerptPlain] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [dirty, setDirty] = useState(false);
  const [discardConfirm, setDiscardConfirm] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setSlug(editing.slug);
      setCategoryId(editing.categoryId);
      setCoverMediaId(editing.coverMediaId);
      setExcerptPlain(editing.excerptPlain ?? "");
      setBodyHtml(editing.bodyHtml ?? "");
      setIsFeatured(editing.isFeatured);
      setSeoTitle(editing.seoTitle ?? "");
      setSeoDescription(editing.seoDescription ?? "");
    } else {
      setTitle("");
      setSlug("");
      setCategoryId(activeCategories[0]?.id ?? "");
      setCoverMediaId(null);
      setExcerptPlain("");
      setBodyHtml("");
      setIsFeatured(false);
      setSeoTitle("");
      setSeoDescription("");
    }
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) catItems[c.id] = c.name;

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        categoryId,
        coverMediaId,
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        excerptPlain: excerptPlain.trim() || null,
        bodyHtml: bodyHtml || null,
        isFeatured,
        seoTitle: seoTitle.trim() || null,
        seoDescription: seoDescription.trim() || null,
      };
      return editing
        ? apiPatch(`/api/v1/admin/articles/${editing.id}`, payload)
        : apiPost("/api/v1/admin/articles", payload);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "articles"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      toast.success(editing ? "Artikel diperbarui." : "Draft artikel dibuat.");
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
            <DialogTitle>{editing ? `Edit Artikel: ${editing.title}` : "Tambah Artikel Baru"}</DialogTitle>
          </DialogHeader>

          <form
            id="article-form"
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
              <div className="flex flex-col gap-5 lg:col-span-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label htmlFor="art-title">Judul Artikel</Label>
                    <Input
                      id="art-title"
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
                    <Label htmlFor="art-slug">Slug URL</Label>
                    <Input
                      id="art-slug"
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
                  <Label htmlFor="art-excerpt">Ringkasan Singkat (opsional)</Label>
                  <textarea
                    id="art-excerpt"
                    rows={2}
                    value={excerptPlain}
                    onChange={(e) => {
                      setExcerptPlain(e.target.value);
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label>Isi Artikel</Label>
                  <RichTextEditor
                    value={bodyHtml}
                    minHeightClass="min-h-64"
                    onChange={(html) => {
                      setBodyHtml(html);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-6 lg:col-span-4">
                <div className="grid gap-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <Label>Kategori Artikel</Label>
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

                  <label className="mt-2 flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={isFeatured}
                      onCheckedChange={(v) => {
                        setIsFeatured(Boolean(v));
                        setDirty(true);
                      }}
                    />
                    <span>Jadikan Featured Article</span>
                  </label>
                </div>

                <div className="rounded-lg border border-border p-4">
                  <CoverPicker
                    label="Cover Artikel"
                    mediaId={coverMediaId}
                    onChange={(id) => {
                      setCoverMediaId(id);
                      setDirty(true);
                    }}
                  />
                </div>

                <div className="grid gap-3 rounded-lg border border-border p-4">
                  <h3 className="text-sm font-semibold">SEO (Opsional)</h3>
                  <div className="grid gap-1">
                    <Label htmlFor="art-seo-t">SEO Title</Label>
                    <Input
                      id="art-seo-t"
                      value={seoTitle}
                      onChange={(e) => {
                        setSeoTitle(e.target.value);
                        setDirty(true);
                      }}
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="art-seo-d">SEO Description</Label>
                    <textarea
                      id="art-seo-d"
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
            <Button type="submit" form="article-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan sebagai Draft"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={discardConfirm}
        onOpenChange={setDiscardConfirm}
        title="Buang Perubahan?"
        description="Ada perubahan artikel yang belum disimpan. Yakin ingin menutup?"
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
