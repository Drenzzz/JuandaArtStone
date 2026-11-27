import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../components/ui/button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

const STEPS = [
  {
    title: "Pilih Material & Finishing",
    description:
      "Jelajahi katalog andesit, marmer, granit, atau palimanan lalu catat jenis tekstur dan ukuran yang paling sesuai dengan konsep ruang Anda.",
  },
  {
    title: "Konsultasi Volume & Stok",
    description:
      "Hubungi tim kami melalui WhatsApp atau formulir pertanyaan untuk mendiskusikan kebutuhan luas area, ketebalan, serta ketersediaan material.",
  },
  {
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
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead
        title={t("about.title")}
        subtitle={settings.description || t("about.subtitle")}
      />

      <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-8 md:py-24">
        <h2 className="font-serif text-3xl font-bold tracking-tight md:text-4xl">
          {t("about.processTitle")}
        </h2>

        <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.title} className="bg-card p-8">
              <h3 className="font-serif text-2xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-foreground/80">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap gap-4">
          <a
            href="/catalog"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "min-h-11 rounded-none px-7",
            )}
          >
            {t("common.viewCatalog")}
            <IconArrowRight className="size-4" />
          </a>
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 rounded-none px-7",
              )}
            >
              <IconBrandWhatsapp className="size-4" />
              {t("common.askWhatsapp")}
            </a>
          )}
        </div>
      </section>
    </GuestShell>
  );
}
