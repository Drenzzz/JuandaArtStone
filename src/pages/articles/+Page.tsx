import { IconSearch } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { ArticleIndexRow } from "../../components/guest/article/article-index-row";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { mediaSrcSet, mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";
import type { data } from "./+data";

function pageHref(page: number, query: { q: string; category: string }) {
  const sp = new URLSearchParams();
  if (query.category) sp.set("category", query.category);
  if (query.q) sp.set("q", query.q);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/articles?${qs}` : "/articles";
}

function categoryHref(slug: string, q: string) {
  const sp = new URLSearchParams();
  if (slug) sp.set("category", slug);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/articles?${qs}` : "/articles";
}

export default function Page() {
  const {
    settings,
    categories,
    activeCategory,
    featuredArticle,
    items,
    pagination,
    query,
  } = useData<Awaited<ReturnType<typeof data>>>();

  const pages = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);
  const hasAnyArticles = Boolean(featuredArticle) || items.length > 0;

  return (
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead
        title={activeCategory ? activeCategory.name : t("nav.articles")}
        subtitle="Panduan material batu alam, teknik pemasangan, dan inspirasi arsitektur tropis."
      />

      <div className="border-b border-border bg-card/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={categoryHref("", query.q)}
              className={cn(
                "inline-flex min-h-10 items-center border px-4 text-sm font-medium transition-colors",
                !query.category
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted",
              )}
            >
              {t("catalog.allCategories")}
            </a>
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={categoryHref(cat.slug, query.q)}
                className={cn(
                  "inline-flex min-h-10 items-center border px-4 text-sm font-medium transition-colors",
                  query.category === cat.slug
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {cat.name}
              </a>
            ))}
          </div>

          <form method="GET" action="/articles" className="flex w-full items-center gap-2 md:w-auto">
            {query.category && <input type="hidden" name="category" value={query.category} />}
            <div className="relative flex-1 md:w-72">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                name="q"
                defaultValue={query.q}
                placeholder="Cari judul atau topik artikel..."
                aria-label="Cari artikel"
                className="h-11 w-full border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center border border-primary bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Cari
            </button>
          </form>
        </div>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8 md:py-16">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-10 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        {featuredArticle && (
          <a
            href={`/articles/${featuredArticle.slug}`}
            className="group mb-12 grid grid-cols-1 overflow-hidden border border-border bg-card lg:grid-cols-12"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-muted lg:col-span-7 lg:aspect-auto lg:min-h-[340px]">
              {featuredArticle.cover ? (
                <img
                  src={mediaUrl(featuredArticle.cover, 1600)}
                  srcSet={mediaSrcSet(featuredArticle.cover)}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  alt={featuredArticle.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-gradient-to-br from-muted to-secondary/70 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Artikel Pilihan
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-5 p-6 md:p-10 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-primary">
                  <span>Artikel Pilihan</span>
                  <span aria-hidden="true">•</span>
                  <span className="text-muted-foreground">{featuredArticle.categoryName}</span>
                </div>
                <h2 className="font-serif text-2xl font-normal leading-tight tracking-tight text-foreground md:text-3xl">
                  {featuredArticle.title}
                </h2>
                {featuredArticle.excerptPlain && (
                  <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                    {featuredArticle.excerptPlain}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                <span>
                  {featuredArticle.readingMinutes} {t("common.minutes")}
                </span>
                <span className="font-medium text-primary">{t("common.readMore")} →</span>
              </div>
            </div>
          </a>
        )}

        {!hasAnyArticles ? (
          <div className="border border-border bg-card px-6 py-16 text-center">
            <p className="font-serif text-2xl text-foreground">Belum ada artikel yang cocok</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Coba kata kunci lain atau lihat semua kategori artikel.
            </p>
            {(query.q || query.category) && (
              <a
                href="/articles"
                className="mt-6 inline-flex min-h-11 items-center border border-border bg-background px-5 text-sm font-medium hover:bg-muted"
              >
                Lihat Semua Artikel
              </a>
            )}
          </div>
        ) : (
          <div>
            {items.map((article) => (
              <ArticleIndexRow key={article.id} article={article} />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
            {pagination.page > 1 && (
              <a
                href={pageHref(pagination.page - 1, query)}
                className="inline-flex min-h-11 items-center border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
              >
                {t("common.previous")}
              </a>
            )}
            {pages.map((p) => (
              <a
                key={p}
                href={pageHref(p, query)}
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
                href={pageHref(pagination.page + 1, query)}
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
