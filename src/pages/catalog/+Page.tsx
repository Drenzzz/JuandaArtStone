import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { CatalogFilterBar } from "../../components/guest/catalog/catalog-filter-bar";
import { CatalogHeader } from "../../components/guest/catalog/catalog-header";
import { CatalogPagination } from "../../components/guest/catalog/catalog-pagination";
import { ProductGrid } from "../../components/guest/catalog/product-grid";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

export default function Page() {
  const { settings, categories, activeCategory, items, pagination, query } =
    useData<Awaited<ReturnType<typeof data>>>();

  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <CatalogHeader
        title={activeCategory ? activeCategory.name : t("catalog.title")}
        subtitle={t("catalog.subtitle")}
        total={pagination.total}
        activeCategoryName={activeCategory?.name ?? null}
      />

      <CatalogFilterBar
        categories={categories}
        activeCategory={query.category}
        activeCategoryName={activeCategory?.name ?? null}
        q={query.q}
        sort={query.sort}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-7 pb-14 sm:px-6 lg:px-8">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-8 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        <ProductGrid items={items} />

        <CatalogPagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          query={query}
        />

        <div className="jas-mineral-gradient mt-14 flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="max-w-xl font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              Butuh potongan ukuran atau finishing khusus?
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-foreground/75">
              Konsultasikan ketebalan, motif potongan, dan ketersediaan stok proyek langsung dengan tim kami.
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
      </section>
    </GuestShell>
  );
}
