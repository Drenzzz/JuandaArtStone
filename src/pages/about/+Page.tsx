import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { AboutHeader } from "../../components/guest/about/about-header";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

const STORY_PARAGRAPHS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus, nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.",
  "Integer in mauris eu nibh euismod gravida. Duis ac tellus et risus vulputate vehicula. Donec lobortis risus a elit. Etiam tempor. Ut ullamcorper, ligula eu tempor congue, eros est euismod turpis, id tincidunt sapien risus a quam.",
];

const STEPS = [
  {
    step: "01",
    title: "Pilih Material & Finishing",
    description:
      "Jelajahi katalog andesit, marmer, granit, atau palimanan lalu catat jenis tekstur dan ukuran yang paling sesuai dengan konsep ruang Anda.",
  },
  {
    step: "02",
    title: "Konsultasi Volume & Stok",
    description:
      "Hubungi tim kami melalui WhatsApp atau formulir pertanyaan untuk mendiskusikan kebutuhan luas area, ketebalan, serta ketersediaan material.",
  },
  {
    step: "03",
    title: "Koordinasi Pengiriman Proyek",
    description:
      "Setelah spesifikasi disepakati bersama tim toko, kami menyiapkan pengemasan dan pengiriman material menuju lokasi proyek Anda.",
  },
];

export default function Page() {
  const { settings } = useData<Awaited<ReturnType<typeof data>>>();
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <AboutHeader
        title={t("about.title")}
        subtitle={settings.description || t("about.subtitle")}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Profil Usaha
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-foreground/80">
              {STORY_PARAGRAPHS.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-muted">
              <img
                src="/images/catalog-hero.jpg"
                alt="Sampel dan lempeng batu alam Juanda Art Stone"
                width={1600}
                height={900}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-border/70 pt-12 md:mt-20">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            {t("about.processTitle")}
          </h2>

          <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <li
                key={item.title}
                className="flex flex-col rounded-2xl border border-border/70 bg-card p-6 sm:p-8"
              >
                <span className="inline-flex w-fit items-center rounded-full bg-secondary/12 px-3 py-1 text-xs font-medium tabular-nums text-secondary">
                  Langkah {item.step}
                </span>
                <h3 className="mt-4 font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground/75 sm:text-base">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="jas-mineral-gradient mt-16 flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="max-w-xl font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              {t("home.closingTitle")}
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-foreground/75">
              {t("home.closingSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            {waHref && (
              <MagneticButton>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "min-h-11 rounded-full px-6 text-sm font-semibold",
                  )}
                >
                  <IconBrandWhatsapp className="size-4" />
                  {t("common.askWhatsapp")}
                </a>
              </MagneticButton>
            )}
            <a
              href="/catalog"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 rounded-full px-6 text-sm font-semibold",
              )}
            >
              {t("common.viewCatalog")}
              <IconArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
