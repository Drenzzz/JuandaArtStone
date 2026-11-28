import { usePageContext } from "vike-react/usePageContext";
import logoUrl from "../assets/logo.svg";

interface SeoHeadData {
  settings?: {
    faviconUrl?: string | null;
  };
  meta?: {
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    robots?: string;
  };
  jsonLd?: string[];
}

export function Head() {
  const pageContext = usePageContext();
  const data = (pageContext.data ?? {}) as SeoHeadData;
  const meta = data.meta;
  const faviconHref = data.settings?.faviconUrl || logoUrl;

  return (
    <>
      <link rel="icon" href={faviconHref} />
      {meta?.canonical && <link rel="canonical" href={meta.canonical} />}
      {meta?.robots && <meta name="robots" content={meta.robots} />}
      {meta?.title && <meta property="og:title" content={meta.title} />}
      {meta?.description && <meta property="og:description" content={meta.description} />}
      {meta?.canonical && <meta property="og:url" content={meta.canonical} />}
      {meta?.ogImage && <meta property="og:image" content={meta.ogImage} />}
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content={meta?.ogImage ? "summary_large_image" : "summary"} />
      {data.jsonLd?.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schema }}
        />
      ))}
    </>
  );
}
