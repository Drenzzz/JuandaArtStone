export interface MediaAsset {
  provider: "cloudinary" | "local";
  publicId: string;
  version?: number | null;
  format?: string | null;
  width?: number | null;
  height?: number | null;
}

export type CdnWidth = 400 | 800 | 1600;

function cloudName(): string {
  return (
    (typeof process !== "undefined" ? process.env?.CLOUDINARY_CLOUD_NAME : undefined) ?? ""
  ).trim();
}

export function isExternalUrl(publicId: string): boolean {
  return publicId.startsWith("http://") || publicId.startsWith("https://");
}

export function mediaUrl(asset: MediaAsset, width: CdnWidth = 800): string {
  if (isExternalUrl(asset.publicId)) {
    return asset.publicId;
  }
  if (asset.provider === "local") {
    return asset.publicId.startsWith("/") ? asset.publicId : `/${asset.publicId}`;
  }
  const cloud = cloudName();
  if (!cloud) {
    return asset.publicId;
  }
  const versionPart = asset.version ? `v${asset.version}/` : "";
  const formatPart = asset.format ? `.${asset.format}` : "";
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${width}/${versionPart}${asset.publicId}${formatPart}`;
}

export function mediaSrcSet(asset: MediaAsset): string | undefined {
  if (isExternalUrl(asset.publicId) || asset.provider === "local") {
    return undefined;
  }
  const widths: CdnWidth[] = [400, 800, 1600];
  return widths.map((w) => `${mediaUrl(asset, w)} ${w}w`).join(", ");
}

export function ogImageUrl(asset: MediaAsset | null | undefined): string | undefined {
  if (!asset) return undefined;
  if (isExternalUrl(asset.publicId) || asset.provider === "local") {
    return mediaUrl(asset, 800);
  }
  const cloud = cloudName();
  if (!cloud) return undefined;
  const versionPart = asset.version ? `v${asset.version}/` : "";
  const formatPart = asset.format ? `.${asset.format}` : "";
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,w_1200,h_630,c_fill/${versionPart}${asset.publicId}${formatPart}`;
}
