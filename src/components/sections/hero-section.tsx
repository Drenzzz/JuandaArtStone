import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import { buttonVariants } from "../ui/button";
import { MagneticButton } from "../ui/magnetic-button";

export function HeroSection({
  heroImageUrl,
  whatsappNumber,
  whatsappMessage,
}: {
  heroImageUrl?: string | null;
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
}) {
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildGeneralWhatsappMessage(whatsappMessage),
  );

  return (
    <section className="relative flex min-h-[88dvh] items-end overflow-hidden bg-neutral-950 text-white">
      {heroImageUrl && (
        <img
          src={heroImageUrl}
          alt={t("brand.heroTitle")}
          width={1600}
          height={1000}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/45 to-neutral-950/30"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-32 pb-16 md:px-8 md:pb-24">
        <div className="max-w-3xl">
          <h1 className="font-serif text-5xl leading-[0.98] font-bold tracking-tight text-white md:text-7xl lg:text-8xl">
            {t("brand.heroTitle")}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
            {t("brand.heroSubtitle")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <a
                href="/catalog"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-11 rounded-none px-7 text-sm font-semibold",
                )}
              >
                {t("common.viewCatalog")}
                <IconArrowRight className="size-4" />
              </a>
            </MagneticButton>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 rounded-none border-white/40 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white",
                )}
              >
                <IconBrandWhatsapp className="size-4" />
                {t("common.askWhatsapp")}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
