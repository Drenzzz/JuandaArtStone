import { cn } from "cn";
import { useData } from "vike-react/useData";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { PortfolioTimeline } from "../../components/guest/portfolio/portfolio-timeline";
import { t } from "../../lib/messages/id";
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

  return (
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead
        title={activeCategory ? activeCategory.name : t("nav.portfolio")}
        subtitle="Dokumentasi proyek pemasangan batu alam pada hunian pribadi, resor, dan bangunan komersial."
      />

      <div className="border-b border-border bg-card/60">
        <nav
          aria-label="Kategori Portofolio"
          className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-6 px-4 md:px-8"
        >
          <a
            href="/portfolio"
            className={cn(
              "inline-flex min-h-12 items-center border-b-2 text-sm font-medium transition-colors",
              !query.category
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            Semua Proyek
          </a>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`/portfolio?category=${cat.slug}`}
              className={cn(
                "inline-flex min-h-12 items-center border-b-2 text-sm font-medium transition-colors",
                query.category === cat.slug
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {cat.name}
            </a>
          ))}
        </nav>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8 md:py-16">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-12 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        <PortfolioTimeline items={items} />

        {pagination.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-16 flex flex-wrap items-center justify-center gap-2">
            {pagination.page > 1 && (
              <a
                href={pageHref(pagination.page - 1, query.category)}
                className="inline-flex min-h-11 items-center border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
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
                  "inline-flex min-h-11 min-w-11 items-center justify-center border px-3 text-sm font-medium",
                  p === pagination.page
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:bg-muted",
                )}
              >
                {p}
              </a>
            ))}
            {pagination.page < pagination.totalPages && (
              <a
                href={pageHref(pagination.page + 1, query.category)}
                className="inline-flex min-h-11 items-center border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
              >
                {t("common.next")}
              </a>
            )}
          </nav>
        )}
      </section>
    </GuestShell>
  );
}
