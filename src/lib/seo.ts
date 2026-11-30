// SEO helper "server-only": SITE_URL dibaca dari process.env (tanpa PUBLIC_*).
export function getSiteUrl(): string {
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
  const base = getSiteUrl();
  return {
    title: input.title,
    description: input.description,
    canonical: `${base}${input.canonicalPath.startsWith("/") ? input.canonicalPath : `/${input.canonicalPath}`}`,
    ogImage: input.ogImage
      ? input.ogImage.startsWith("http")
        ? input.ogImage
        : `${base}${input.ogImage}`
      : `${base}/images/og-default.png`,
    ...(input.noindex ? { robots: "noindex, follow" } : {}),
  };
}

export function countPlainWords(text: string | null | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function buildCategoryListingSeo(options: {
  basePath: "/catalog" | "/articles" | "/portfolio";
  categorySlug?: string | null;
  categoryDescriptionPlain?: string | null;
  hasSearchOrFilterParams?: boolean;
}): { canonicalPath: string; noindex: boolean; indexableCategory: boolean } {
  if (options.hasSearchOrFilterParams) {
    return {
      canonicalPath: options.basePath,
      noindex: true,
      indexableCategory: false,
    };
  }
  if (!options.categorySlug) {
    return {
      canonicalPath: options.basePath,
      noindex: false,
      indexableCategory: false,
    };
  }
  const indexableCategory = countPlainWords(options.categoryDescriptionPlain) >= 100;
  return {
    canonicalPath: indexableCategory
      ? `${options.basePath}?category=${encodeURIComponent(options.categorySlug)}`
      : options.basePath,
    noindex: !indexableCategory,
    indexableCategory,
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
    url: getSiteUrl(),
    ...(description ? { description } : {}),
  });
}

export function localBusinessJsonLd(input: {
  name: string;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
}): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.name,
    url: getSiteUrl(),
    ...(input.description ? { description: input.description } : {}),
    ...(input.address ? { address: input.address } : {}),
    ...(input.phone ? { telephone: input.phone } : {}),
  });
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): string {
  const base = getSiteUrl();
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${base}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  });
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  publisherName: string;
  publishedAt?: Date | string | null;
  updatedAt?: Date | string | null;
  imageUrl?: string;
}): string {
  const base = getSiteUrl();
  const url = `${base}${input.path.startsWith("/") ? input.path : `/${input.path}`}`;
  const toIso = (d: Date | string | null | undefined) =>
    d instanceof Date ? d.toISOString() : typeof d === "string" && d ? d : undefined;

  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    publisher: {
      "@type": "Organization",
      name: input.publisherName,
    },
    ...(toIso(input.publishedAt) ? { datePublished: toIso(input.publishedAt) } : {}),
    ...(toIso(input.updatedAt) ? { dateModified: toIso(input.updatedAt) } : {}),
    ...(input.imageUrl ? { image: [input.imageUrl] } : {}),
  });
}
