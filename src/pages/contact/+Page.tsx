import {
  IconBrandWhatsapp,
  IconClock,
  IconExternalLink,
  IconMapPin,
  IconShare,
} from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { ContactHeader } from "../../components/guest/contact/contact-header";
import { InquiryForm } from "../../components/guest/contact/inquiry-form";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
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
    <GuestShell settings={settings}>
      <ContactHeader title={t("contact.title")} subtitle={t("contact.subtitle")} />

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="jas-mineral-gradient flex flex-col justify-between gap-8 rounded-3xl border border-border/70 p-6 sm:p-8 lg:col-span-5">
            <div>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
                {t("contact.infoTitle")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/75">
                Konsultasikan ketersediaan stok, ukuran potongan, dan pengiriman langsung bersama tim kami.
              </p>

              <dl className="mt-7 flex flex-col gap-5 text-sm sm:text-base">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary/12 text-secondary">
                    <IconBrandWhatsapp className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      {t("contact.whatsappLabel")}
                    </dt>
                    <dd className="mt-0.5">
                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium tabular-nums text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary"
                        >
                          +{settings.whatsappNumber}
                        </a>
                      ) : (
                        <span className="text-muted-foreground">{t("common.notProvided")}</span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary/12 text-secondary">
                    <IconMapPin className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      {t("contact.addressLabel")}
                    </dt>
                    <dd className="mt-0.5 text-foreground">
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
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4"
                      >
                        {t("contact.openMaps")}
                        <IconExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary/12 text-secondary">
                    <IconClock className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      {t("contact.openingHoursLabel")}
                    </dt>
                    <dd className="mt-0.5 text-foreground tabular-nums">
                      {settings.openingHours ? (
                        <span>{settings.openingHours}</span>
                      ) : (
                        <span className="text-muted-foreground">{t("common.notProvided")}</span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary/12 text-secondary">
                    <IconShare className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      {t("contact.socialLabel")}
                    </dt>
                    <dd className="mt-1">
                      {socialEntries.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {socialEntries.map(([name, url]) => (
                            <a
                              key={name}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-full border border-border/80 bg-card px-3.5 py-1 text-xs font-medium capitalize text-foreground transition-colors hover:border-primary/40 hover:text-primary"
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

            {waHref && (
              <div className="border-t border-border/60 pt-6">
                <MagneticButton>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "lg" }),
                      "min-h-11 w-full rounded-full px-6 text-sm font-semibold sm:w-auto",
                    )}
                  >
                    <IconBrandWhatsapp className="size-4" />
                    {t("common.askWhatsapp")}
                  </a>
                </MagneticButton>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
              {t("contact.formTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/75">
              Isi formulir berikut untuk permintaan penawaran, estimasi volume, atau konsultasi kebutuhan proyek Anda.
            </p>
            <div className="mt-6">
              <InquiryForm sourcePath="/contact" />
            </div>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
