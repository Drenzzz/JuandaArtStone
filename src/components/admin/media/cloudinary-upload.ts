import { apiPost } from "../../../lib/api-client";
import { compressImageToWebp } from "../../../lib/image-compress";

export interface UploadedMedia {
  id: string;
  thumbUrl: string;
  url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

interface SignPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowed_formats: string;
  max_file_size: number;
  uploadUrl: string;
}

export async function uploadImageDirect(file: File): Promise<UploadedMedia> {
  const compressed = await compressImageToWebp(file);
  const sign = await apiPost<SignPayload>("/api/v1/admin/uploads/sign");

  const fd = new FormData();
  fd.append("file", compressed);
  fd.append("api_key", sign.apiKey);
  fd.append("timestamp", String(sign.timestamp));
  fd.append("signature", sign.signature);
  fd.append("folder", sign.folder);
  fd.append("allowed_formats", sign.allowed_formats);

  const cloudRes = await fetch(sign.uploadUrl, { method: "POST", body: fd });
  if (!cloudRes.ok) {
    const errText = await cloudRes.text().catch(() => "");
    throw new Error(`Upload ke Cloudinary gagal (${cloudRes.status}): ${errText || "Cek kuota atau konfigurasi"}`);
  }
  const cloudJson = (await cloudRes.json()) as {
    public_id: string;
    version: number;
    format: string;
    width: number;
    height: number;
    bytes: number;
  };

  return apiPost<UploadedMedia>("/api/v1/admin/media", {
    publicId: cloudJson.public_id,
    version: cloudJson.version,
    format: cloudJson.format,
    width: cloudJson.width,
    height: cloudJson.height,
    bytes: cloudJson.bytes,
  });
}
