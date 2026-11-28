import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { PortfolioHeader } from "../../components/guest/portfolio/portfolio-header";
import { PortfolioTimeline } from "../../components/guest/portfolio/portfolio-timeline";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

function pageHref(page: number, category: string) {
  const sp = new URLSearchParams();
  if (category) sp.set("category", category);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/portfolio?${qs}` : "/portfolio";
}

export default function Page() {
  const { settings, categories, activeCategory, items, pagination, query } =
    useData<Awaited<ReturnType<typeof data>>>();

  const pages = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <PortfolioHeader
        title={activeCategory ? activeCategory.name : t("nav.portfolio")}
        subtitle="Dokumentasi proyek pemasangan batu alam pada hunian pribadi, resor, dan bangunan komersial."
        total={pagination.total}
        activeCategoryName={activeCategory?.name ?? null}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-3 sm:p-4">
          <nav
            aria-label="Kategori Portofolio"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
          >
            <a
              href="/portfolio"
              aria-current={!query.category ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                !query.category
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/80 text-foreground hover:bg-accent",
              )}
            >
              Semua Proyek
            </a>
            {categories.map((cat) => {
              const isActive = query.category === cat.slug;
              return (
                <a
                  key={cat.id}
                  href={`/portfolio?category=${cat.slug}`}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/80 text-foreground hover:bg-accent",
                  )}
                >
                  {cat.name}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-10 pb-14 sm:px-6 lg:px-8">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-10 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        <PortfolioTimeline items={items} />

        {pagination.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
            {pagination.page > 1 && (
              <a
                href={pageHref(pagination.page - 1, query.category)}
                className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
              >
                {t("common.previous")}
              </a>
            )}
            {pages.map((p) => (
              <a
                key={p}
                href={pageHref(p, query.category)}
                aria-current={p === pagination.page ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-medium tabular-nums transition-colors",
                  p === pagination.page
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/80 bg-card hover:bg-muted",
                )}
              >
                {p}
              </a>
            ))}
            {pagination.page < pagination.totalPages && (
              <a
                href={pageHref(pagination.page + 1, query.category)}
                className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
              >
                {t("common.next")}
              </a>
            )}
          </nav>
        )}

        <div className="jas-mineral-gradient mt-16 flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="max-w-xl font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              Merencanakan proyek fasad, lantai, atau kolam?
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-foreground/75">
              Diskusikan referensi material, estimasi volume, hingga saran pola pasang bersama tim kami.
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
