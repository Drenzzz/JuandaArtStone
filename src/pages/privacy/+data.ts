import { getPublicBusinessSettings } from "../../database/drizzle/queries/public";
import { t } from "../../lib/messages/id";
import { buildMeta } from "../../lib/seo";

export async function data() {
  const settings = await getPublicBusinessSettings();
  const meta = buildMeta({
    title: `${t("privacy.title")} — ${settings.siteName}`,
    description: t("privacy.subtitle"),
    canonicalPath: "/privacy",
  });
  return { settings, meta };
}
