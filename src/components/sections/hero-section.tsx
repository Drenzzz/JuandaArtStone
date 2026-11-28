import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import type { PublicCategoryItem, PublicProductCard } from "../../database/drizzle/queries/public";
import { mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import { buttonVariants } from "../ui/button";

interface SpecimenTile {
  id: string;
  label: string;
  href: string;
  imgUrl: string | null;
  swatchClass: string;
}

const SWATCH_CLASSES = [
  "bg-[#2d2926] text-[#f5efe6]",
  "bg-[#dfd5c6] text-[#26201c]",
  "bg-[#515a4d] text-[#f4f1ea]",
] as const;

export function HeroSection({
  heroImageUrl,
  featuredProducts = [],
  whatsappNumber,
  whatsappMessage,
}: {
  heroImageUrl?: string | null;
  categories?: PublicCategoryItem[];
  featuredProducts?: PublicProductCard[];
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
}) {
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildGeneralWhatsappMessage(whatsappMessage),
  );

  const tiles: SpecimenTile[] = featuredProducts
    .filter((p) => Boolean(p.primaryImage))
    .slice(0, 3)
    .map((p, idx) => ({
      id: `prod-${p.id}`,
      label: p.name,
      href: `/catalog/${p.slug}`,
      imgUrl: p.primaryImage ? mediaUrl(p.primaryImage, 800) : null,
      swatchClass: SWATCH_CLASSES[idx % SWATCH_CLASSES.length],
    }));

  if (tiles.length === 0 && heroImageUrl) {
    tiles.push({
      id: "hero-fallback",
      label: t("brand.name"),
      href: "/catalog",
      imgUrl: heroImageUrl,
      swatchClass: SWATCH_CLASSES[0],
    });
  }

  const leadTile = tiles[0];
  const secondaryTiles = tiles.slice(1, 3);

  return (
    <section className="bg-background pt-20 text-foreground md:pt-16">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 md:min-h-[76dvh] md:grid-cols-12">
        <div className="flex flex-col justify-between px-4 py-10 md:col-span-6 md:px-8 md:py-16 md:pr-10">
          <div className="max-w-xl pt-2 md:pt-6">
            <h1 className="font-serif text-4xl leading-[0.98] font-bold tracking-tight text-foreground sm:text-5xl lg:text-[clamp(3rem,4.4vw,4.25rem)]">
              {t("brand.heroTitle")}
            </h1>
          </div>

          <div className="mt-8 flex flex-col gap-6 md:mt-12">
            <p className="max-w-md text-base leading-relaxed text-foreground/80 md:text-lg">
              {t("brand.heroSubtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/catalog"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-11 rounded-none px-7 text-sm font-semibold",
                )}
              >
                {t("common.viewCatalog")}
                <IconArrowRight data-icon="inline-end" className="size-4" />
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "min-h-11 rounded-none px-6 text-sm font-semibold",
                  )}
                >
                  <IconBrandWhatsapp data-icon="inline-start" className="size-4" />
                  {t("common.askWhatsapp")}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="bg-muted/65 px-4 py-8 md:col-span-6 md:flex md:items-center md:px-8 md:py-12">
          <div className="grid w-full grid-cols-12 items-stretch gap-3 sm:gap-4">
            {leadTile && (
              <a
                href={leadTile.href}
                className={cn(
                  "jas-shutter-reveal group relative overflow-hidden",
                  secondaryTiles.length > 0 ? "col-span-7 aspect-[4/5]" : "col-span-12 aspect-[4/3]",
                  leadTile.swatchClass,
                )}
              >
                {leadTile.imgUrl ? (
                  <img
                    src={leadTile.imgUrl}
                    alt={leadTile.label}
                    width={800}
                    height={1000}
                    fetchPriority="high"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-end p-5">
                    <span className="font-serif text-2xl font-bold">{leadTile.label}</span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 text-white">
                  <span className="font-serif text-base font-semibold">{leadTile.label}</span>
                </div>
              </a>
            )}

            {secondaryTiles.length > 0 && (
              <div className="col-span-5 grid grid-rows-2 gap-3 sm:gap-4">
                {secondaryTiles.map((tile) => (
                  <a
                    key={tile.id}
                    href={tile.href}
                    className={cn("group relative h-full overflow-hidden", tile.swatchClass)}
                  >
                    {tile.imgUrl ? (
                      <img
                        src={tile.imgUrl}
                        alt={tile.label}
                        width={600}
                        height={500}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full items-end p-3">
                        <span className="font-serif text-sm font-semibold">{tile.label}</span>
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 text-white">
                      <span className="line-clamp-1 text-xs font-medium">{tile.label}</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
