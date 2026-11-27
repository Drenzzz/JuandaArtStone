export function normalizeWhatsappNumber(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("08")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function isValidWhatsappNumber(raw: string | null | undefined): boolean {
  const normalized = normalizeWhatsappNumber(raw);
  return /^62\d{8,14}$/.test(normalized);
}

export function buildWhatsappUrl(
  rawNumber: string | null | undefined,
  text: string,
): string | null {
  const normalized = normalizeWhatsappNumber(rawNumber);
  if (!isValidWhatsappNumber(normalized)) {
    return null;
  }
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function buildProductWhatsappMessage(productName: string, absoluteUrl: string): string {
  return [
    "Halo Juanda Art Stone, saya tertarik dengan produk:",
    "",
    `Nama produk: ${productName}`,
    `Link: ${absoluteUrl}`,
    "",
    "Boleh minta informasi harga, ukuran, dan ketersediaan?",
    "Terima kasih.",
  ].join("\n");
}

export function buildGeneralWhatsappMessage(customDefault?: string | null): string {
  if (customDefault && customDefault.trim()) {
    return customDefault.trim();
  }
  return [
    "Halo Juanda Art Stone, saya ingin bertanya mengenai produk batu alam.",
    "Terima kasih.",
  ].join("\n");
}
