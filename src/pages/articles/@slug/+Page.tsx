import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { ArticleIndexRow } from "../../../components/guest/article/article-index-row";
import { ReadingProgressBar } from "../../../components/guest/article/reading-progress-bar";
import { ShareButtons } from "../../../components/guest/article/share-buttons";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../../components/ui/button";
import { MagneticButton } from "../../../components/ui/magnetic-button";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";
import type { data } from "./+data";

function formatArticleDate(value: Date | string | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function Page() {
  const { settings, article, absoluteUrl, relatedArticles } =
    useData<Awaited<ReturnType<typeof data>>>();

  const published = formatArticleDate(article.publishedAt);
  const metaParts = [published, `${article.readingMinutes} ${t("common.minutes")}`].filter(Boolean);
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(`Saya baru membaca artikel "${article.title}" dan ingin berkonsultasi.`),
  );

  return (
    <GuestShell settings={settings}>
      <ReadingProgressBar />

      <article className="mx-auto w-full max-w-4xl px-4 pt-24 pb-16 sm:px-6 md:pt-28">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <a href="/" className="transition-colors hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/articles" className="transition-colors hover:text-foreground">
            {t("nav.articles")}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={`/articles?category=${article.category.slug}`}
            className="transition-colors hover:text-foreground"
          >
            {article.category.name}
          </a>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-muted-foreground sm:text-sm">
            <span className="rounded-full bg-secondary/12 px-3.5 py-1 text-secondary">
              {article.category.name}
            </span>
            <span className="tabular-nums">{metaParts.join(" · ")}</span>
          </div>

          <h1 className="font-serif text-3xl leading-[1.1] font-bold tracking-tight text-foreground md:text-5xl">
            {article.title}
          </h1>

          {article.excerptPlain && (
            <p className="text-base leading-relaxed text-foreground/75 md:text-lg">
              {article.excerptPlain}
            </p>
          )}
        </header>

        {article.cover && (
          <figure className="my-8 overflow-hidden rounded-3xl border border-border/60 bg-muted md:my-10">
            <img
              src={mediaUrl(article.cover, 1600)}
              srcSet={mediaSrcSet(article.cover)}
              sizes="(max-width: 896px) 100vw, 896px"
              alt={article.title}
              width={article.cover.width || 1600}
              height={article.cover.height || 900}
              fetchPriority="high"
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>
        )}

        <div
          className="prose prose-stone prose-lg mt-8 max-w-none leading-relaxed text-foreground/90 prose-headings:font-serif prose-headings:font-bold prose-a:text-primary"
          dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
        />

        <div className="jas-mineral-gradient mt-12 flex flex-col justify-between gap-5 rounded-3xl border border-border/70 p-6 sm:flex-row sm:items-center sm:p-8">
          <ShareButtons title={article.title} url={absoluteUrl} />

          {waHref ? (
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
          ) : (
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
          )}
        </div>

        {relatedArticles.length > 0 && (
          <section className="mt-14 border-t border-border/70 pt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
                Artikel Terkait
              </h2>
              <a
                href="/articles"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4"
              >
                Semua Artikel
                <IconArrowRight className="size-4" />
              </a>
            </div>
            <div className="space-y-4">
              {relatedArticles.map((item) => (
                <ArticleIndexRow key={item.id} article={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </GuestShell>
  );
}
