import { useData } from "vike-react/useData";
import { InquiryForm } from "../../../components/guest/contact/inquiry-form";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
import { ProductGallery } from "../../../components/guest/product/product-gallery";
import { ProductInfo } from "../../../components/guest/product/product-info";
import { RelatedContent } from "../../../components/guest/product/related-content";
import { t } from "../../../lib/messages/id";
import type { data } from "./+data";

export default function Page() {
  const { settings, product, absoluteUrl, relatedProducts, relatedArticles, relatedProjects } =
    useData<Awaited<ReturnType<typeof data>>>();

  return (
    <GuestShell settings={settings}>
      <div className="mx-auto w-full max-w-7xl px-4 pt-28 pb-20 md:px-8 md:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/catalog" className="hover:text-foreground">
            {t("nav.catalog")}
          </a>
          {product.category && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={`/catalog?category=${encodeURIComponent(product.category.slug)}`}
                className="hover:text-foreground"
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

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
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

        <div className="mt-20">
          <RelatedContent
            products={relatedProducts}
            articles={relatedArticles}
            projects={relatedProjects}
          />
        </div>

        <section className="mt-20 bg-card p-8 md:p-10">
          <h2 className="font-serif text-2xl font-bold tracking-tight md:text-3xl">
            {t("product.inquiryTitle")}
          </h2>
          <div className="mt-6 max-w-2xl">
            <InquiryForm productId={product.id} sourcePath={`/catalog/${product.slug}`} />
          </div>
        </section>
      </div>
    </GuestShell>
  );
}
