import { IconBrandWhatsapp, IconClock, IconExternalLink, IconMapPin, IconShare } from "@tabler/icons-react";
import { useData } from "vike-react/useData";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { InquiryForm } from "../../components/guest/contact/inquiry-form";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

export default function Page() {
  const { settings } = useData<Awaited<ReturnType<typeof data>>>();
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );
  const socialEntries = Object.entries(settings.socialLinks);

  return (
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead title={t("contact.title")} subtitle={t("contact.subtitle")} />

      <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 py-16 md:px-8 md:py-24 lg:grid-cols-12">
        <div className="bg-card p-8 lg:col-span-5">
          <h2 className="font-serif text-2xl font-bold tracking-tight">
            {t("contact.infoTitle")}
          </h2>

          <dl className="mt-8 flex flex-col gap-6 text-base">
            <div className="flex items-start gap-3">
              <IconBrandWhatsapp className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t("contact.whatsappLabel")}
                </dt>
                <dd className="mt-1">
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      +{settings.whatsappNumber}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">{t("common.notProvided")}</span>
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <IconMapPin className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t("contact.addressLabel")}
                </dt>
                <dd className="mt-1">
                  {settings.address ? (
                    <span>{settings.address}</span>
                  ) : (
                    <span className="text-muted-foreground">{t("common.notProvided")}</span>
                  )}
                </dd>
                {settings.mapsUrl && (
                  <a
                    href={settings.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary underline underline-offset-4"
                  >
                    {t("contact.openMaps")}
                    <IconExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <IconClock className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t("contact.openingHoursLabel")}
                </dt>
                <dd className="mt-1">
                  {settings.openingHours ? (
                    <span>{settings.openingHours}</span>
                  ) : (
                    <span className="text-muted-foreground">{t("common.notProvided")}</span>
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <IconShare className="mt-1 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-sm font-semibold text-muted-foreground">
                  {t("contact.socialLabel")}
                </dt>
                <dd className="mt-1">
                  {socialEntries.length > 0 ? (
                    <div className="flex flex-wrap gap-4">
                      {socialEntries.map(([name, url]) => (
                        <a
                          key={name}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="capitalize text-primary underline underline-offset-4"
                        >
                          {name}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">{t("common.notProvided")}</span>
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="bg-card p-8 lg:col-span-7">
          <h2 className="font-serif text-2xl font-bold tracking-tight">
            {t("contact.formTitle")}
          </h2>
          <div className="mt-6">
            <InquiryForm sourcePath="/contact" />
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
