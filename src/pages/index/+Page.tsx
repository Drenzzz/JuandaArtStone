import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../components/guest/layout/guest-shell";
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
    <GuestShell settings={settings}>
      <HeroSection
        heroImageUrl={heroImageUrl}
        categories={categories}
        featuredProducts={featuredProducts}
        whatsappNumber={settings.whatsappNumber}
        whatsappMessage={settings.whatsappMessage}
      />
      <FeaturedProductsSection products={featuredProducts} categories={categories} />
      <FeaturesSection />
      <LatestContentSection projects={latestProjects} articles={latestArticles} />

      <section className="bg-muted/45 py-16 md:py-20">
        <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-4 md:flex-row md:items-center md:px-8">
          <div>
            <h2 className="max-w-xl font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              {t("home.closingTitle")}
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-foreground/75">
              {t("home.closingSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "min-h-11 rounded-none px-6 text-sm font-semibold",
                )}
              >
                <IconBrandWhatsapp data-icon="inline-start" className="size-4" />
                {t("common.askWhatsapp")}
              </a>
            )}
            <a
              href="/contact"
              className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary"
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
