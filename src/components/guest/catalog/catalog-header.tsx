import { t } from "../../../lib/messages/id";
import { AsciiStoneCanvas } from "../../ui/ascii-stone-canvas";

export function CatalogHeader({
  title,
  subtitle,
  total,
  activeCategoryName,
}: {
  title: string;
  subtitle: string;
  total: number;
  activeCategoryName?: string | null;
}) {
  return (
    <section className="bg-background pt-20 pb-5 sm:pt-24 sm:pb-6">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-border/30 bg-[#1a1613] p-6 text-[#f4ede3] sm:p-10 lg:px-12 lg:py-12">
          <div className="absolute inset-0 z-0">
            <img
              src="/images/catalog-hero.jpg"
              alt="Koleksi lempeng dan sampel batu alam arsitektural Juanda Art Stone"
              width={1600}
              height={900}
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#171310]/95 via-[#171310]/75 to-[#171310]/25"
            />
          </div>

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-[#e4d6c5]/85"
              >
                <a href="/" className="transition-colors hover:text-white">
                  {t("nav.home")}
                </a>
                <span aria-hidden="true">/</span>
                {activeCategoryName ? (
                  <>
                    <a href="/catalog" className="transition-colors hover:text-white">
                      {t("nav.catalog")}
                    </a>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page" className="text-white">
                      {activeCategoryName}
                    </span>
                  </>
                ) : (
                  <span aria-current="page" className="text-white">
                    {t("nav.catalog")}
                  </span>
                )}
              </nav>

              <h1 className="font-serif text-3xl leading-[1.08] font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {title}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#f0e6da]/90 sm:text-base">
                {subtitle}
              </p>
              <p className="mt-4 text-xs font-medium tabular-nums text-[#e4d6c5]/90 sm:text-sm">
                {t("catalog.showingCount", { count: total })}
              </p>
            </div>

            <div className="hidden lg:block lg:w-64 lg:shrink-0">
              <AsciiStoneCanvas
                cols={28}
                rows={7}
                className="w-full text-[#f0e4d6]/45 transition-colors hover:text-[#f5ebe0]/85"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
