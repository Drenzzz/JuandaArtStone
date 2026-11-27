import { useState } from "react";
import { IconArrowDown, IconArrowUp, IconPhotoPlus, IconStar, IconStarFilled, IconTrash } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { uploadImageDirect } from "./cloudinary-upload";

export interface GalleryImageRow {
  id: string;
  mediaId: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  thumbUrl: string;
  url: string;
}

export function GalleryManager({
  kind,
  entityId,
}: {
  kind: "products" | "projects";
  entityId: string;
}) {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const qKey = ["admin", kind, entityId, "images"];

  const { data: images = [], isLoading } = useQuery({
    queryKey: qKey,
    queryFn: () => apiGet<GalleryImageRow[]>(`/api/v1/admin/${kind}/${entityId}/images`),
  });

  const attachMutation = useMutation({
    mutationFn: (payload: { mediaId: string; altText: string; isPrimary: boolean }) =>
      apiPost<GalleryImageRow>(`/api/v1/admin/${kind}/${entityId}/images`, payload),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qKey }),
    onError: (err: Error) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ imageId, altText, isPrimary }: { imageId: string; altText?: string; isPrimary?: boolean }) =>
      apiPatch<GalleryImageRow>(`/api/v1/admin/${kind}/${entityId}/images/${imageId}`, {
        ...(altText !== undefined ? { altText } : {}),
        ...(isPrimary !== undefined ? { isPrimary } : {}),
      }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qKey }),
    onError: (err: Error) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) =>
      apiPatch(`/api/v1/admin/${kind}/${entityId}/images/reorder`, { ids }),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: qKey });
      const prev = qc.getQueryData<GalleryImageRow[]>(qKey);
      if (prev) {
        const byId = new Map(prev.map((r) => [r.id, r]));
        qc.setQueryData(
          qKey,
          ids.map((id, i) => ({ ...byId.get(id)!, sortOrder: i })).filter(Boolean),
        );
      }
      return { prev };
    },
    onError: (_err, _ids, ctx) => {
      if (ctx?.prev) qc.setQueryData(qKey, ctx.prev);
      toast.error("Gagal mengurutkan foto.");
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: qKey }),
  });

  const detachMutation = useMutation({
    mutationFn: (imageId: string) =>
      apiDelete(`/api/v1/admin/${kind}/${entityId}/images/${imageId}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: qKey }),
    onError: (err: Error) => toast.error(err.message),
  });

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (images.length + files.length > 10) {
      toast.error("Maksimal 10 foto per konten.");
      return;
    }
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const uploaded = await uploadImageDirect(file);
        await attachMutation.mutateAsync({
          mediaId: uploaded.id,
          altText: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          isPrimary: images.length === 0 && i === 0,
        });
      }
      toast.success("Foto ditambahkan ke galeri.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    reorderMutation.mutate(copy.map((r) => r.id));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Galeri Foto ({images.length}/10)</span>
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
          <IconPhotoPlus className="size-4" />
          <span>{uploading ? "Mengunggah..." : "Unggah Foto"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading || images.length >= 10}
            className="sr-only"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {isLoading ? (
        <p className="text-xs text-muted-foreground">Memuat galeri...</p>
      ) : images.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Belum ada foto. Unggah hingga 10 foto untuk konten ini.
        </p>
      ) : (
        <div className="grid gap-2">
          {images.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border p-2">
              <img
                src={item.thumbUrl}
                alt={item.altText ?? ""}
                className="size-14 shrink-0 rounded object-cover"
              />
              <Input
                defaultValue={item.altText ?? ""}
                placeholder="Alt text wajib"
                onBlur={(e) => {
                  const val = e.target.value.trim();
                  if (val && val !== (item.altText ?? "")) {
                    updateMutation.mutate({ imageId: item.id, altText: val });
                  }
                }}
                className="h-8 text-xs"
              />
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="icon-xs"
                  variant={item.isPrimary ? "default" : "ghost"}
                  aria-label="Jadikan foto utama"
                  onClick={() => updateMutation.mutate({ imageId: item.id, isPrimary: true })}
                >
                  {item.isPrimary ? <IconStarFilled className="size-3.5" /> : <IconStar className="size-3.5" />}
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  disabled={idx === 0}
                  aria-label="Naikkan urutan"
                  onClick={() => move(idx, -1)}
                >
                  <IconArrowUp className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  disabled={idx === images.length - 1}
                  aria-label="Turunkan urutan"
                  onClick={() => move(idx, 1)}
                >
                  <IconArrowDown className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="Lepas foto"
                  onClick={() => detachMutation.mutate(item.id)}
                >
                  <IconTrash className="size-3.5 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
