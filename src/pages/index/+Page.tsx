import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { FeaturedProductsSection } from "../../components/sections/featured-products-section";
import { FeaturesSection } from "../../components/sections/features-section";
import { HeroSection } from "../../components/sections/hero-section";
import { LatestContentSection } from "../../components/sections/latest-content-section";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

export default function Page() {
  const { settings, featuredProducts, latestProjects, latestArticles } =
    useData<Awaited<ReturnType<typeof data>>>();

  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <HeroSection
        whatsappNumber={settings.whatsappNumber}
        whatsappMessage={settings.whatsappMessage}
      />
      <FeaturedProductsSection products={featuredProducts} />
      <FeaturesSection />
      <LatestContentSection projects={latestProjects} articles={latestArticles} />

      <section className="py-12 md:py-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="jas-mineral-gradient flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:flex-row md:items-center md:p-12">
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
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-h-11 rounded-full px-6 text-sm font-semibold",
                )}
              >
                {t("nav.contact")}
                <IconArrowRight className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
