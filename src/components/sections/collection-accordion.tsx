import { IconArrowRight, IconArrowUpRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { PublicCategoryItem } from "../../database/drizzle/queries/public";
import { mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";

const MINERAL_SWATCHES = [
  "bg-[#2e2a27] text-[#f5efe6]",
  "bg-[#dfd5c6] text-[#24201c]",
  "bg-[#50584b] text-[#f4f1ea]",
  "bg-[#c8b9a3] text-[#24201c]",
  "bg-[#8b6b4d] text-[#fbf8f3]",
  "bg-[#443e39] text-[#f5efe6]",
] as const;

export function CollectionAccordion({ categories }: { categories: PublicCategoryItem[] }) {
  if (categories.length === 0) return null;
  const visible = categories.slice(0, 6);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col justify-between gap-6 lg:col-span-3">
          <div>
            <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-4xl">
              {t("home.categoriesTitle")}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-foreground/75">
              {t("home.categoriesSubtitle")}
            </p>
          </div>

          <a
            href="/catalog"
            className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
          >
            {t("common.viewAllCatalog")}
            <IconArrowRight className="size-4" />
          </a>
        </div>

        {/* Desktop: baseline-aligned frame run with lead category lifted */}
        <div className="hidden items-end gap-3 lg:col-span-9 lg:flex">
          {visible.map((cat, idx) => {
            const img = cat.image ? mediaUrl(cat.image, 800) : null;
            const isLead = idx === 0;
            const swatch = MINERAL_SWATCHES[idx % MINERAL_SWATCHES.length];

            return (
              <a
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className={cn(
                  "group relative flex flex-1 flex-col justify-end overflow-hidden transition-[flex-grow] duration-500 ease-out hover:flex-[1.8] focus-visible:flex-[1.8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isLead ? "h-[410px] flex-[1.6]" : "h-[285px]",
                  !img && swatch,
                )}
              >
                {img && (
                  <>
                    <img
                      src={img}
                      alt={cat.name}
                      width={800}
                      height={1000}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                    />
                  </>
                )}

                <div
                  className={cn(
                    "relative z-10 flex w-full items-end justify-between gap-2 p-5",
                    img && "text-white",
                  )}
                >
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl leading-snug font-bold tracking-tight">
                      {cat.name}
                    </h3>
                    {cat.descriptionPlain && (
                      <p
                        className={cn(
                          "mt-1.5 line-clamp-2 text-xs leading-relaxed opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100",
                          img ? "text-white/80" : "opacity-80",
                        )}
                      >
                        {cat.descriptionPlain}
                      </p>
                    )}
                  </div>
                  <IconArrowUpRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </a>
            );
          })}
        </div>

        {/* Mobile / Tablet: horizontal scroll-snap with lead frame taller */}
        <div className="no-scrollbar flex items-end gap-3 overflow-x-auto pb-2 lg:hidden">
          {visible.map((cat, idx) => {
            const img = cat.image ? mediaUrl(cat.image, 800) : null;
            const swatch = MINERAL_SWATCHES[idx % MINERAL_SWATCHES.length];
            return (
              <a
                key={cat.id}
                href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className={cn(
                  "relative flex shrink-0 flex-col justify-end overflow-hidden",
                  idx === 0 ? "h-72 w-60" : "h-56 w-48",
                  !img && swatch,
                )}
              >
                {img && (
                  <>
                    <img
                      src={img}
                      alt={cat.name}
                      width={600}
                      height={800}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    />
                  </>
                )}
                <div
                  className={cn(
                    "relative z-10 flex items-center justify-between gap-2 p-4",
                    img && "text-white",
                  )}
                >
                  <h3 className="font-serif text-lg font-bold leading-tight">{cat.name}</h3>
                  <IconArrowUpRight className="size-4 shrink-0" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
