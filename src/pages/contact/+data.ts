import { getPublicBusinessSettings } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { breadcrumbJsonLd, buildMeta } from "../../lib/seo";

export async function data() {
  const settings = await getPublicBusinessSettings();
  const meta = buildMeta({
    title: `${t("contact.title")} | ${settings.siteName}`,
    description: t("contact.subtitle"),
    canonicalPath: "/contact",
  });
  const jsonLd = [
    breadcrumbJsonLd([
      { name: t("nav.home"), path: "/" },
      { name: t("nav.contact"), path: "/contact" },
    ]),
  ];
  return { settings, meta, jsonLd };
}
