import { IconArrowRight, IconBrandWhatsapp, IconSearch, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { ArticleHeader } from "../../components/guest/article/article-header";
import { ArticleIndexRow } from "../../components/guest/article/article-index-row";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { Button, buttonVariants } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { mediaSrcSet, mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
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
  const hasFilters = Boolean(query.category || query.q);
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <ArticleHeader
        title={activeCategory ? activeCategory.name : t("nav.articles")}
        subtitle="Panduan material batu alam, teknik pemasangan, dan inspirasi arsitektur tropis."
        total={pagination.total}
        activeCategoryName={activeCategory?.name ?? null}
      />

      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/80 bg-card/90 p-3 sm:p-4">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            <nav
              aria-label="Kategori Artikel"
              className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
            >
              <a
                href={categoryHref("", query.q)}
                aria-current={!query.category ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors",
                  !query.category
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/80 text-foreground hover:bg-accent",
                )}
              >
                {t("common.allCategories")}
              </a>
              {categories.map((cat) => {
                const isActive = query.category === cat.slug;
                return (
                  <a
                    key={cat.id}
                    href={categoryHref(cat.slug, query.q)}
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

            <form
              method="GET"
              action="/articles"
              className="flex flex-1 items-center gap-2 sm:flex-initial"
            >
              {query.category && <input type="hidden" name="category" value={query.category} />}
              <label htmlFor="article-search" className="sr-only">
                Cari artikel
              </label>
              <div className="relative flex-1 sm:w-64">
                <Input
                  id="article-search"
                  type="search"
                  name="q"
                  defaultValue={query.q}
                  placeholder="Cari judul atau topik artikel..."
                  className={cn(
                    "h-10 w-full rounded-full border-border/80 bg-background px-4 text-sm",
                    query.q ? "pr-9" : "",
                  )}
                />
                {query.q && (
                  <a
                    href={categoryHref(query.category, "")}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute top-1/2 right-2.5 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <IconX className="size-3.5" />
                  </a>
                )}
              </div>
              <Button type="submit" size="default" className="h-10 shrink-0 rounded-full px-5 text-sm font-semibold">
                <IconSearch className="size-4" />
                <span className="sr-only sm:not-sr-only">Cari</span>
              </Button>
            </form>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground sm:text-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Filter aktif:</span>
              {activeCategory?.name && (
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                  {activeCategory.name}
                </span>
              )}
              {query.q && (
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                  &ldquo;{query.q}&rdquo;
                </span>
              )}
            </div>
            <a
              href="/articles"
              className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Reset filter
            </a>
          </div>
        )}
      </div>

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-14 sm:px-6 lg:px-8">
        {activeCategory?.descriptionHtml && (
          <div
            className="prose prose-stone mb-8 max-w-3xl text-base leading-relaxed text-foreground/85"
            dangerouslySetInnerHTML={{ __html: activeCategory.descriptionHtml }}
          />
        )}

        {featuredArticle && (
          <a
            href={`/articles/${featuredArticle.slug}`}
            className="group mb-10 grid grid-cols-1 overflow-hidden rounded-3xl border border-border/70 bg-card transition-colors hover:border-border lg:grid-cols-12"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-muted lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
              {featuredArticle.cover ? (
                <img
                  src={mediaUrl(featuredArticle.cover, 1600)}
                  srcSet={mediaSrcSet(featuredArticle.cover)}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  alt={featuredArticle.title}
                  width={featuredArticle.cover.width || 1600}
                  height={featuredArticle.cover.height || 1000}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full min-h-[260px] w-full items-center justify-center bg-muted text-xs font-medium text-muted-foreground">
                  Artikel Pilihan
                </div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-5 p-6 md:p-10 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="rounded-full bg-primary/12 px-3 py-1 text-primary">
                    Artikel Pilihan
                  </span>
                  <span className="rounded-full bg-secondary/12 px-3 py-1 text-secondary">
                    {featuredArticle.categoryName}
                  </span>
                </div>
                <h2 className="font-serif text-2xl leading-tight font-bold tracking-tight text-foreground transition-colors group-hover:text-primary md:text-3xl">
                  {featuredArticle.title}
                </h2>
                {featuredArticle.excerptPlain && (
                  <p className="line-clamp-4 text-sm leading-relaxed text-foreground/75 md:text-base">
                    {featuredArticle.excerptPlain}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs font-medium text-muted-foreground">
                <span className="tabular-nums">
                  {featuredArticle.readingMinutes} {t("common.minutes")}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                  {t("common.readMore")}
                  <IconArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </a>
        )}

        {!hasAnyArticles ? (
          <div className="jas-mineral-gradient rounded-2xl border border-border/70 px-6 py-16 text-center">
            <p className="font-serif text-2xl font-bold text-foreground">
              Belum ada artikel yang cocok
            </p>
            <p className="mt-2 text-sm text-foreground/75">
              Coba kata kunci lain atau lihat semua kategori artikel.
            </p>
            {(query.q || query.category) && (
              <a
                href="/articles"
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Lihat Semua Artikel
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((article) => (
              <ArticleIndexRow key={article.id} article={article} />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            {pagination.page > 1 && (
              <a
                href={pageHref(pagination.page - 1, query)}
                className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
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
                href={pageHref(pagination.page + 1, query)}
                className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
              >
                {t("common.next")}
              </a>
            )}
          </nav>
        )}

        <div className="jas-mineral-gradient mt-14 flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:flex-row md:items-center md:p-10">
          <div>
            <h2 className="max-w-xl font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              Punya pertanyaan soal pemilihan atau perawatan batu?
            </h2>
            <p className="mt-2 max-w-lg text-base leading-relaxed text-foreground/75">
              Tim kami siap membantu rekomendasi material, finishing, dan cara perawatan sesuai area pemasangan.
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
