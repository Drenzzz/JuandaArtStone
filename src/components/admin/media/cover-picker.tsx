import { useState } from "react";
import { IconPhotoPlus, IconTrash } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { uploadImageDirect } from "./cloudinary-upload";

export function CoverPicker({
  label,
  mediaId,
  onChange,
}: {
  label: string;
  mediaId: string | null;
  onChange: (nextId: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const { data: preview } = useQuery({
    queryKey: ["admin", "media", mediaId],
    queryFn: () => apiGet<{ id: string; thumbUrl: string; url: string }>(`/api/v1/admin/media/${mediaId}`),
    enabled: Boolean(mediaId),
  });

  async function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadImageDirect(file);
      onChange(uploaded.id);
      toast.success("Gambar diunggah.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3">
        {preview?.thumbUrl ? (
          <img
            src={preview.thumbUrl}
            alt={label}
            className="size-16 rounded-md border border-border object-cover"
          />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-md border border-dashed border-border text-[11px] text-muted-foreground">
            Kosong
          </div>
        )}

        <div className="flex items-center gap-2">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
            <IconPhotoPlus className="size-4" />
            <span>{uploading ? "Mengunggah..." : mediaId ? "Ganti" : "Unggah"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              className="sr-only"
              onChange={(e) => {
                void handleFile(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          {mediaId && (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label={`Hapus ${label}`}
              onClick={() => onChange(null)}
            >
              <IconTrash className="size-4 text-destructive" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
