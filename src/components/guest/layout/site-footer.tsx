import { IconBrandWhatsapp, IconMapPin } from "@tabler/icons-react";
import type { PublicBusinessSettings } from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";

export function SiteFooter({ settings }: { settings: PublicBusinessSettings }) {
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );
  const socialEntries = Object.entries(settings.socialLinks);

  return (
    <footer className="overflow-hidden bg-foreground text-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-16 pb-10 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.businessName}
                  className="size-8 shrink-0 rounded-lg object-contain"
                />
              )}
              <p className="font-serif text-2xl font-bold tracking-tight md:text-3xl">
                {settings.businessName}
              </p>
            </div>
            <p className="mt-4 max-w-md text-base leading-relaxed text-background/75">
              {settings.description || t("brand.tagline")}
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-background/70">
              {t("nav.menu")}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-base">
              <li>
                <a href="/catalog" className="text-background/90 hover:text-background hover:underline">
                  {t("nav.catalog")}
                </a>
              </li>
              <li>
                <a href="/portfolio" className="text-background/90 hover:text-background hover:underline">
                  {t("nav.portfolio")}
                </a>
              </li>
              <li>
                <a href="/articles" className="text-background/90 hover:text-background hover:underline">
                  {t("nav.articles")}
                </a>
              </li>
              <li>
                <a href="/about" className="text-background/90 hover:text-background hover:underline">
                  {t("nav.about")}
                </a>
              </li>
              <li>
                <a href="/contact" className="text-background/90 hover:text-background hover:underline">
                  {t("nav.contact")}
                </a>
              </li>
              <li>
                <a href="/privacy" className="text-background/90 hover:text-background hover:underline">
                  {t("privacy.title")}
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-background/70">
              {t("contact.infoTitle")}
            </h2>
            <div className="mt-4 flex flex-col gap-3 text-base text-background/85">
              {settings.address ? (
                <p className="flex items-start gap-2">
                  <IconMapPin className="mt-1 size-4 shrink-0" />
                  <span>{settings.address}</span>
                </p>
              ) : (
                <p className="text-sm text-background/60">{t("common.notProvided")}</p>
              )}
              {settings.openingHours && <p className="text-sm text-background/75">{settings.openingHours}</p>}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-medium text-background underline underline-offset-4"
                >
                  <IconBrandWhatsapp className="size-4" />
                  {t("nav.whatsappCta")}
                </a>
              )}
              {socialEntries.length > 0 && (
                <div className="flex flex-wrap gap-4 pt-2 text-sm">
                  {socialEntries.map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="capitalize underline-offset-4 hover:underline"
                    >
                      {name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-14 select-none font-serif text-[clamp(2.4rem,9vw,8.25rem)] leading-[0.88] font-bold tracking-tight text-background/12"
        >
          {settings.businessName}
        </p>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-background/15 pt-6 text-sm text-background/65 md:flex-row md:items-center">
          <p>&copy; {new Date().getFullYear()} {settings.businessName}.</p>
          <a href="/privacy" className="hover:underline">
            {t("privacy.title")}
          </a>
        </div>
      </div>
    </footer>
  );
}
