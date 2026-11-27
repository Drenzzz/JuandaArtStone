import { useState } from "react";
import { IconArrowDown, IconArrowUp, IconPhotoPlus, IconStar, IconStarFilled, IconTrash } from "@tabler/icons-react";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { uploadImageDirect } from "./cloudinary-upload";

export interface DraftGalleryItem {
  mediaId: string;
  thumbUrl: string;
  altText: string;
  isPrimary: boolean;
}

export function DraftGalleryManager({
  items,
  onChange,
}: {
  items: DraftGalleryItem[];
  onChange: (next: DraftGalleryItem[]) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (items.length + files.length > 10) {
      toast.error("Maksimal 10 foto per konten.");
      return;
    }
    setUploading(true);
    try {
      const next = [...items];
      for (const file of Array.from(files)) {
        const uploaded = await uploadImageDirect(file);
        next.push({
          mediaId: uploaded.id,
          thumbUrl: uploaded.thumbUrl,
          altText: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          isPrimary: next.length === 0,
        });
      }
      onChange(next);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  }

  function setPrimary(idx: number) {
    onChange(items.map((item, i) => ({ ...item, isPrimary: i === idx })));
  }

  function remove(idx: number) {
    const filtered = items.filter((_, i) => i !== idx);
    if (filtered.length > 0 && !filtered.some((i) => i.isPrimary)) {
      filtered[0] = { ...filtered[0], isPrimary: true };
    }
    onChange(filtered);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Galeri Foto ({items.length}/10)</span>
        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
          <IconPhotoPlus className="size-4" />
          <span>{uploading ? "Mengunggah..." : "Unggah Foto"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading || items.length >= 10}
            className="sr-only"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
          Belum ada foto. Foto bersifat opsional dan dapat ditambah kapan saja.
        </p>
      ) : (
        <div className="grid gap-2">
          {items.map((item, idx) => (
            <div key={item.mediaId} className="flex items-center gap-3 rounded-lg border border-border p-2">
              <img src={item.thumbUrl} alt={item.altText} className="size-14 shrink-0 rounded object-cover" />
              <Input
                value={item.altText}
                placeholder="Alt text wajib"
                required
                onChange={(e) => {
                  const copy = [...items];
                  copy[idx] = { ...copy[idx], altText: e.target.value };
                  onChange(copy);
                }}
                className="h-8 text-xs"
              />
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  size="icon-xs"
                  variant={item.isPrimary ? "default" : "ghost"}
                  aria-label="Jadikan foto utama"
                  onClick={() => setPrimary(idx)}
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
                  disabled={idx === items.length - 1}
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
                  onClick={() => remove(idx)}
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
