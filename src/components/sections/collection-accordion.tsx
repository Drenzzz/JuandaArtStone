import { IconArrowUpRight } from "@tabler/icons-react";
import type { PublicCategoryItem } from "../../database/drizzle/queries/public";
import { mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";

export function CollectionAccordion({ categories }: { categories: PublicCategoryItem[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <h2 className="font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
            {t("home.categoriesTitle")}
          </h2>
        </div>
        <div className="md:col-span-5">
          <p className="text-base leading-relaxed text-foreground/80">
            {t("home.categoriesSubtitle")}
          </p>
        </div>
      </div>

      {/* Desktop: horizontal flex-expanding panels */}
      <div className="mt-12 hidden h-[520px] gap-3 md:flex">
        {categories.slice(0, 6).map((cat) => {
          const img = cat.image ? mediaUrl(cat.image, 800) : null;
          return (
            <a
              key={cat.id}
              href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
              className="group relative flex flex-1 items-end overflow-hidden bg-muted transition-[flex-grow] duration-500 ease-out hover:flex-[4] focus-visible:flex-[4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {img && (
                <img
                  src={img}
                  alt={cat.name}
                  width={800}
                  height={1000}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="relative z-10 flex w-full items-end justify-between p-6 text-white">
                <div>
                  <h3 className="font-serif text-2xl font-bold tracking-tight">{cat.name}</h3>
                  {cat.descriptionPlain && (
                    <p className="mt-2 line-clamp-2 max-w-sm text-sm text-white/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {cat.descriptionPlain}
                    </p>
                  )}
                </div>
                <IconArrowUpRight className="size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          );
        })}
      </div>

      {/* Mobile: stacked cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:hidden">
        {categories.slice(0, 6).map((cat) => {
          const img = cat.image ? mediaUrl(cat.image, 800) : null;
          return (
            <a
              key={cat.id}
              href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
              className="relative flex h-56 items-end overflow-hidden bg-muted"
            >
              {img && (
                <img
                  src={img}
                  alt={cat.name}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="relative z-10 flex w-full items-center justify-between p-5 text-white">
                <h3 className="font-serif text-2xl font-bold">{cat.name}</h3>
                <IconArrowUpRight className="size-5" />
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
