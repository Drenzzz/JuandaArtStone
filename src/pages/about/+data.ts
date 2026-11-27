import { getPublicBusinessSettings } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildMeta } from "../../lib/seo";

export async function data() {
  const settings = await getPublicBusinessSettings();
  const meta = buildMeta({
    title: `${t("about.title")} — ${settings.siteName}`,
    description: settings.description || t("about.subtitle"),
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
