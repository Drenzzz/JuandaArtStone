import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { CollectionAccordion } from "../../components/sections/collection-accordion";
import { FeaturedProductsSection } from "../../components/sections/featured-products-section";
import { FeaturesSection } from "../../components/sections/features-section";
import { HeroSection } from "../../components/sections/hero-section";
import { LatestContentSection } from "../../components/sections/latest-content-section";
import { buttonVariants } from "../../components/ui/button";
import { mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

export default function Page() {
  const { settings, categories, featuredProducts, latestProjects, latestArticles } =
    useData<Awaited<ReturnType<typeof data>>>();

  const heroImageUrl =
    featuredProducts[0]?.primaryImage
      ? mediaUrl(featuredProducts[0].primaryImage, 1600)
      : categories[0]?.image
        ? mediaUrl(categories[0].image, 1600)
        : null;

  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings} overDarkHero>
      <HeroSection
        heroImageUrl={heroImageUrl}
        whatsappNumber={settings.whatsappNumber}
        whatsappMessage={settings.whatsappMessage}
      />
      <CollectionAccordion categories={categories} />
      <FeaturedProductsSection products={featuredProducts} />
      <FeaturesSection />
      <LatestContentSection projects={latestProjects} articles={latestArticles} />

      <section className="bg-accent py-20 md:py-28">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 md:grid-cols-12 md:items-center md:px-8">
          <div className="md:col-span-8">
            <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-5xl">
              {t("home.closingTitle")}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/80">
              {t("home.closingSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-11 rounded-none px-6",
                )}
              >
                <IconBrandWhatsapp className="size-4" />
                {t("common.askWhatsapp")}
              </a>
            )}
            <a
              href="/contact"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 rounded-none px-6",
              )}
            >
              {t("nav.contact")}
              <IconArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
