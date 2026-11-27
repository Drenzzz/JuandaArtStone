import { xmlEscape } from "../../lib/seo";

export default function Page() {
  const base = (typeof process !== "undefined" && process.env?.SITE_URL) || "https://juandaartstone.com";
  const urls: Array<{ loc: string; lastmod?: string }> = [
    { loc: `${base}/` },
    { loc: `${base}/catalog` },
    { loc: `${base}/articles` },
    { loc: `${base}/portfolio` },
  ];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${xmlEscape(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`),
    "</urlset>",
  ].join("\n");
  return (
    <p>
      {xml}
    </p>
  );
}
