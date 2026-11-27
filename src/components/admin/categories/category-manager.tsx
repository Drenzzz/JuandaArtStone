import { useState } from "react";
import { IconEdit, IconPlus, IconRestore, IconTrash } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Checkbox } from "../../ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { ConfirmationDialog } from "../confirmation-dialog";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  descriptionHtml: string | null;
  descriptionPlain: string | null;
  sortOrder: number;
  isActive: boolean;
  deletedAt: string | null;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function CategoryManagerDialog({
  kind,
  open,
  onOpenChange,
}: {
  kind: "products" | "articles" | "portfolio";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const qc = useQueryClient();
  const [showTrashed, setShowTrashed] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [descriptionHtml, setDescriptionHtml] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [formErr, setFormErr] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<{ row: CategoryRow; force: boolean } | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["admin", "categories", kind, showTrashed],
    queryFn: () =>
      apiGet<CategoryRow[]>(
        `/api/v1/admin/categories/${kind}${showTrashed ? "?trash=trashed" : ""}`,
      ),
    enabled: open,
  });

  function resetForm() {
    setEditing(null);
    setName("");
    setSlug("");
    setDescriptionHtml("");
    setSortOrder(0);
    setIsActive(true);
    setFormErr("");
  }

  function startEdit(row: CategoryRow) {
    setEditing(row);
    setName(row.name);
    setSlug(row.slug);
    setDescriptionHtml(row.descriptionHtml ?? "");
    setSortOrder(row.sortOrder);
    setIsActive(row.isActive);
    setFormErr("");
  }

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        descriptionHtml: descriptionHtml.trim() || undefined,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };
      return editing
        ? apiPatch<CategoryRow>(`/api/v1/admin/categories/${kind}/${editing.id}`, payload)
        : apiPost<CategoryRow>(`/api/v1/admin/categories/${kind}`, payload);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "categories", kind] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(editing ? "Kategori diperbarui." : "Kategori ditambahkan.");
      resetForm();
    },
    onError: (err: Error) => setFormErr(err.message),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => apiPatch(`/api/v1/admin/categories/${kind}/${id}/restore`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "categories", kind] });
      toast.success("Kategori dipulihkan.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, force }: { id: string; force: boolean }) =>
      apiDelete(`/api/v1/admin/categories/${kind}/${id}${force ? "?force=true" : ""}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "categories", kind] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setConfirmTarget(null);
      toast.success("Kategori dihapus.");
    },
    onError: (err: Error) => {
      setConfirmTarget(null);
      toast.error(err.message);
    },
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Kelola Kategori</DialogTitle>
            <DialogDescription>
              Tambah, ubah, nonaktifkan, atau hapus sementara kategori. Kategori dengan deskripsi
              minimal 100 kata dapat diindeks oleh mesin pencari.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 md:grid-cols-12">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormErr("");
                saveMutation.mutate();
              }}
              className="flex flex-col gap-3 rounded-lg border border-border p-4 md:col-span-5"
            >
              <h3 className="text-sm font-semibold">
                {editing ? `Edit: ${editing.name}` : "Kategori Baru"}
              </h3>
              {formErr && (
                <p role="alert" className="rounded bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                  {formErr}
                </p>
              )}
              <div className="grid gap-1">
                <Label htmlFor="cat-name">Nama</Label>
                <Input
                  id="cat-name"
                  value={name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setName(v);
                    if (!editing) setSlug(slugify(v));
                  }}
                  required
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  required
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="cat-order">Urutan</Label>
                <Input
                  id="cat-order"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="cat-desc">Deskripsi (HTML / teks, opsional)</Label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={descriptionHtml}
                  onChange={(e) => setDescriptionHtml(e.target.value)}
                  className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={isActive}
                  onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                />
                <span>Aktif tampil di publik</span>
              </label>
              <div className="flex gap-2 pt-1">
                <Button type="submit" size="sm" disabled={saveMutation.isPending}>
                  <IconPlus className="size-4" />
                  {editing ? "Simpan" : "Tambah"}
                </Button>
                {editing && (
                  <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                    Batal
                  </Button>
                )}
              </div>
            </form>

            <div className="flex flex-col gap-3 md:col-span-7">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {showTrashed ? "Sampah Kategori" : "Daftar Kategori"} ({categories.length})
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => setShowTrashed((v) => !v)}
                >
                  {showTrashed ? "Lihat Aktif" : "Lihat Sampah"}
                </Button>
              </div>

              <div className="divide-y divide-border rounded-lg border border-border">
                {categories.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">Tidak ada kategori.</p>
                ) : (
                  categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium">{c.name}</span>
                          {!c.isActive && <Badge variant="outline">Nonaktif</Badge>}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">/{c.slug}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {showTrashed ? (
                          <>
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="ghost"
                              aria-label={`Pulihkan ${c.name}`}
                              onClick={() => restoreMutation.mutate(c.id)}
                            >
                              <IconRestore className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="ghost"
                              aria-label={`Hapus permanen ${c.name}`}
                              onClick={() => setConfirmTarget({ row: c, force: true })}
                            >
                              <IconTrash className="size-4 text-destructive" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="ghost"
                              aria-label={`Edit ${c.name}`}
                              onClick={() => startEdit(c)}
                            >
                              <IconEdit className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              size="icon-xs"
                              variant="ghost"
                              aria-label={`Buang ${c.name}`}
                              onClick={() => setConfirmTarget({ row: c, force: false })}
                            >
                              <IconTrash className="size-4 text-destructive" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={Boolean(confirmTarget)}
        onOpenChange={(v) => !v && setConfirmTarget(null)}
        title={confirmTarget?.force ? "Hapus Permanen Kategori" : "Pindahkan ke Sampah"}
        description={
          confirmTarget?.force
            ? `Hapus permanen "${confirmTarget.row.name}"? Akan ditolak (409) jika masih dipakai konten.`
            : `Pindahkan "${confirmTarget?.row.name ?? ""}" ke sampah?`
        }
        confirmLabel={confirmTarget?.force ? "Hapus Permanen" : "Buang"}
        destructive
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (confirmTarget) {
            deleteMutation.mutate({ id: confirmTarget.row.id, force: confirmTarget.force });
          }
        }}
      />
    </>
  );
}
