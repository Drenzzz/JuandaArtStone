import { getPublicBusinessSettings } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildMeta } from "../../lib/seo";

export async function data() {
  const settings = await getPublicBusinessSettings();
  const meta = buildMeta({
    title: `${t("about.title")} | ${settings.siteName}`,
    description: `${t("about.subtitle")}. Penyedia batu alam Andesit dan Palimanan berpengalaman 5–10 tahun untuk hunian dan proyek di Jabodetabek.`,
    canonicalPath: "/about",
  });
  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.about"), path: "/about" },
    ]),
  ];
  return { settings, meta, jsonLd };
}
