import { getHomepageData } from "../../database/drizzle/queries/public";
import { buildMeta, localBusinessJsonLd, orgJsonLd } from "../../lib/seo";

export async function data() {
  const home = await getHomepageData();
  const meta = buildMeta({
    title: `${home.settings.siteName} — Katalog Batu Alam Arsitektural`,
    description:
      home.settings.description ||
      "Katalog batu alam arsitektural Juanda Art Stone: andesit, marmer, granit, dan palimanan pilihan dengan konsultasi WhatsApp.",
    canonicalPath: "/",
  });
  const jsonLd = [
    orgJsonLd(home.settings.businessName, home.settings.description || undefined),
    localBusinessJsonLd({
      name: home.settings.businessName,
      description: home.settings.description,
      address: home.settings.address,
      phone: home.settings.whatsappNumber,
    }),
  ];
  return { ...home, meta, jsonLd };
}
