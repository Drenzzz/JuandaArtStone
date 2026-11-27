// SEO helper "server-only": SITE_URL dibaca dari process.env (tanpa PUBLIC_*).
function siteUrl(): string {
  return (process.env.SITE_URL ?? "https://juandaartstone.com").replace(/\/$/, "");
}

export interface MetaInput {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
  noindex?: boolean;
}

export function buildMeta(input: MetaInput): Record<string, string> {
  const base = siteUrl();
  return {
    title: input.title,
    description: input.description,
    canonical: `${base}${input.canonicalPath.startsWith("/") ? input.canonicalPath : `/${input.canonicalPath}`}`,
    ...(input.ogImage ? { ogImage: input.ogImage.startsWith("http") ? input.ogImage : `${base}${input.ogImage}` } : {}),
    ...(input.noindex ? { robots: "noindex, follow" } : {}),
  };
}

export function xmlEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function orgJsonLd(siteName: string, description?: string): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl(),
    ...(description ? { description } : {}),
  });
}
