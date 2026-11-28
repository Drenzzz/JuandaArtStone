import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandWhatsapp,
  IconBrandYoutube,
  IconClock,
  IconMapPin,
  IconWorld,
} from "@tabler/icons-react";
import type { PublicBusinessSettings } from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";

const currentYear = new Date().getFullYear();

function SocialIcon({ name }: { name: string }) {
  switch (name.toLowerCase()) {
    case "instagram":
      return <IconBrandInstagram className="size-4 shrink-0" />;
    case "facebook":
      return <IconBrandFacebook className="size-4 shrink-0" />;
    case "tiktok":
      return <IconBrandTiktok className="size-4 shrink-0" />;
    case "youtube":
      return <IconBrandYoutube className="size-4 shrink-0" />;
    default:
      return <IconWorld className="size-4 shrink-0" />;
  }
}

export function SiteFooter({ settings }: { settings: PublicBusinessSettings }) {
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );
  const socialEntries = Object.entries(settings.socialLinks);

  return (
    <footer className="border-t border-background/10 bg-foreground text-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <a href="/" className="inline-flex items-center gap-3">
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
            </a>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-background/75 sm:text-base">
              {settings.description || t("brand.tagline")}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 text-sm text-background/75">
              {settings.address && (
                <p className="flex items-start gap-2.5">
                  <IconMapPin className="mt-0.5 size-4 shrink-0 text-background/60" />
                  <span>{settings.address}</span>
                </p>
              )}
              {settings.openingHours && (
                <p className="flex items-start gap-2.5 tabular-nums">
                  <IconClock className="mt-0.5 size-4 shrink-0 text-background/60" />
                  <span>{settings.openingHours}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="text-xs font-semibold text-background/60">Koleksi</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm sm:text-base">
                <li>
                  <a
                    href="/catalog"
                    className="text-background/90 transition-colors hover:text-background hover:underline"
                  >
                    {t("nav.catalog")}
                  </a>
                </li>
                <li>
                  <a
                    href="/portfolio"
                    className="text-background/90 transition-colors hover:text-background hover:underline"
                  >
                    {t("nav.portfolio")}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-background/60">Informasi</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm sm:text-base">
                <li>
                  <a
                    href="/articles"
                    className="text-background/90 transition-colors hover:text-background hover:underline"
                  >
                    {t("nav.articles")}
                  </a>
                </li>
                <li>
                  <a
                    href="/about"
                    className="text-background/90 transition-colors hover:text-background hover:underline"
                  >
                    {t("nav.about")}
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    className="text-background/90 transition-colors hover:text-background hover:underline"
                  >
                    {t("nav.contact")}
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-xs font-semibold text-background/60">Terhubung</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm sm:text-base">
                {waHref && (
                  <li>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-background/90 transition-colors hover:text-background hover:underline"
                    >
                      <IconBrandWhatsapp className="size-4 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                  </li>
                )}
                {socialEntries.map(([name, url]) => (
                  <li key={name}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 capitalize text-background/90 transition-colors hover:text-background hover:underline"
                    >
                      <SocialIcon name={name} />
                      <span>{name}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-background/15 pt-6 text-xs text-background/65 sm:flex-row sm:items-center sm:text-sm">
          <p>&copy; {currentYear} {settings.businessName}.</p>
          {/* <a href="/privacy" className="transition-colors hover:text-background hover:underline">
            {t("privacy.title")}
          </a> */}
        </div>
      </div>
    </footer>
  );
}
