import { IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { InquiryForm } from "../../../components/guest/contact/inquiry-form";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
import { ProductGallery } from "../../../components/guest/product/product-gallery";
import { ProductInfo } from "../../../components/guest/product/product-info";
import { RelatedContent } from "../../../components/guest/product/related-content";
import { buttonVariants } from "../../../components/ui/button";
import { MagneticButton } from "../../../components/ui/magnetic-button";
import { t } from "../../../lib/messages/id";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";
import type { data } from "./+data";

export default function Page() {
  const { settings, product, absoluteUrl, relatedProducts } =
    useData<Awaited<ReturnType<typeof data>>>();

  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildProductWhatsappMessage(product.name, absoluteUrl),
  );

  return (
    <GuestShell settings={settings}>
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-24 pb-16 sm:px-6 md:pt-28 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
          <a href="/" className="transition-colors hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/catalog" className="transition-colors hover:text-foreground">
            {t("nav.catalog")}
          </a>
          {product.category && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={`/catalog?category=${encodeURIComponent(product.category.slug)}`}
                className="transition-colors hover:text-foreground"
              >
                {product.category.name}
              </a>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-foreground">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <ProductGallery images={product.gallery} productName={product.name} />
          </div>

          <div className="lg:col-span-5">
            <ProductInfo
              name={product.name}
              absoluteUrl={absoluteUrl}
              category={product.category}
              descriptionHtml={product.descriptionHtml}
              materialType={product.materialType}
              color={product.color}
              size={product.size}
              thickness={product.thickness}
              finish={product.finish}
              usageHtml={product.usageHtml}
              whatsappNumber={settings.whatsappNumber}
            />
          </div>
        </div>

        <div className="mt-16 md:mt-20">
          <RelatedContent products={relatedProducts} />
        </div>

        <section
          id="inquiry-section"
          className="jas-mineral-gradient mt-16 scroll-mt-24 rounded-3xl border border-border/70 p-6 sm:p-10 lg:p-12"
        >
          <div className="flex flex-col justify-between gap-5 border-b border-border/60 pb-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-serif text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl">
                {t("product.inquiryTitle")}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">
                Sampaikan estimasi luas pemasangan, pilihan ukuran atau ketebalan, maupun jadwal kebutuhan proyek untuk {product.name}.
              </p>
            </div>

            {waHref && (
              <div className="shrink-0">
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
              </div>
            )}
          </div>

          <div className="mt-7 rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
            <InquiryForm
              productId={product.id}
              sourcePath={`/catalog/${product.slug}`}
              layout="two-column"
            />
          </div>
        </section>
      </div>
    </GuestShell>
  );
}
