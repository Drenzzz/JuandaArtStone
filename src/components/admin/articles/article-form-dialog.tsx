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
  const [seoOpen, setSeoOpen] = useState(false);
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
      setSeoOpen(Boolean(editing.seoTitle || editing.seoDescription));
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
      setSeoOpen(false);
    }
    setDirty(false);
    setErrMsg("");
  }, [open, editing?.id]);

  const catItems: Record<string, string> = {};
  for (const c of activeCategories) catItems[c.id] = c.name;

  const saveMutation = useMutation({
    mutationFn: async (publishAfterCreate: boolean) => {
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
      if (editing) {
        return apiPatch(`/api/v1/admin/articles/${editing.id}`, payload);
      }
      const created = await apiPost<{ id: string }>("/api/v1/admin/articles", payload);
      if (publishAfterCreate && created?.id) {
        await apiPatch(`/api/v1/admin/articles/${created.id}/status`, { status: "published" });
      }
      return created;
    },
    onSuccess: (_data, publishAfterCreate) => {
      void qc.invalidateQueries({ queryKey: ["admin", "articles"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDirty(false);
      onOpenChange(false);
      toast.success(
        editing
          ? "Artikel diperbarui."
          : publishAfterCreate
            ? "Artikel dibuat dan diterbitkan."
            : "Draft artikel disimpan.",
      );
    },
    onError: (err: Error) => setErrMsg(formatApiError(err)),
  });

  function submitForm(publishAfterCreate: boolean) {
    setErrMsg("");
    if (!categoryId) {
      setErrMsg("Kategori artikel wajib dipilih. Jika belum ada, klik Kelola Kategori.");
      return;
    }
    saveMutation.mutate(publishAfterCreate);
  }

  const _unused = ({
  });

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
                {editing ? `Edit Artikel: ${editing.title}` : "Tambah Artikel Baru"}
              </DialogTitle>
              {dirty && (
                <span className="rounded bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">
                  Belum disimpan
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              /articles/{slug || "slug-artikel"}
            </p>
          </DialogHeader>

          <form
            id="article-form"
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
              <div className="flex flex-col gap-5 lg:col-span-8">
                <div className="grid gap-4 rounded-xl border border-border/80 bg-card/50 p-4">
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
                        placeholder="Contoh: Panduan Memilih Batu Andesit"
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
                        placeholder="panduan-memilih-batu-andesit"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="art-excerpt">Ringkasan Singkat (opsional)</Label>
                      <span
                        className={cn(
                          "text-[11px] tabular-nums",
                          excerptPlain.length > 200 ? "text-destructive" : "text-muted-foreground",
                        )}
                      >
                        {excerptPlain.length}/200
                      </span>
                    </div>
                    <textarea
                      id="art-excerpt"
                      rows={2}
                      maxLength={200}
                      value={excerptPlain}
                      onChange={(e) => {
                        setExcerptPlain(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="Ringkasan singkat artikel yang tampil di daftar artikel & pratinjau..."
                      className={textareaClass}
                    />
                  </div>
                </div>

                <div className="grid gap-2 rounded-xl border border-border/80 bg-card/50 p-4">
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

              <div className="flex flex-col gap-5 lg:col-span-4">
                <div className="grid gap-3 rounded-xl border border-border/80 bg-card/50 p-4">
                  <div className="flex items-center justify-between">
                    <Label>Kategori Artikel</Label>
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
                      <SelectValue placeholder="Pilih kategori artikel..." />
                    </SelectTrigger>
                    <SelectContent>
                      {activeCategories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <label className="mt-1 flex cursor-pointer items-center gap-2.5 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm">
                    <Checkbox
                      checked={isFeatured}
                      onCheckedChange={(v) => {
                        setIsFeatured(Boolean(v));
                        setDirty(true);
                      }}
                    />
                    <span>Jadikan Artikel Sorotan (Featured)</span>
                  </label>
                </div>

                <div className="rounded-xl border border-border/80 bg-card/50 p-4">
                  <CoverPicker
                    label="Cover Artikel"
                    mediaId={coverMediaId}
                    onChange={(id) => {
                      setCoverMediaId(id);
                      setDirty(true);
                    }}
                  />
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
                        <Label htmlFor="art-seo-t">SEO Title</Label>
                        <Input
                          id="art-seo-t"
                          value={seoTitle}
                          placeholder={title || "Judul artikel di Google"}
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
                          placeholder={excerptPlain || "Deskripsi singkat untuk hasil pencarian..."}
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
              <Button type="submit" form="article-form" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            ) : (
              <>
                <Button type="submit" form="article-form" variant="outline" disabled={saveMutation.isPending}>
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
