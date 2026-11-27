import { MAX_MEDIA_BYTES } from "./validations/media.schema";

const MAX_DIMENSION = 2000;
const WEBP_QUALITY = 0.85;

export async function compressImageToWebp(file: File): Promise<File> {
  if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
    throw new Error("Format SVG tidak diizinkan demi keamanan.");
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Format file harus JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_MEDIA_BYTES) {
    throw new Error("Ukuran file melebihi batas maksimal 8 MB.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Browser gagal memproses gambar.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
  );
  if (!blob) {
    throw new Error("Gagal mengonversi gambar ke WebP.");
  }
  if (blob.size > MAX_MEDIA_BYTES) {
    throw new Error("Hasil kompresi gambar masih melebihi 8 MB.");
  }

  const baseName = file.name.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.webp`, { type: "image/webp" });
}
