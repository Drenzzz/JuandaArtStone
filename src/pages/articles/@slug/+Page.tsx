import { IconBrandWhatsapp } from "@tabler/icons-react";
import { useData } from "vike-react/useData";
import { ArticleIndexRow } from "../../../components/guest/article/article-index-row";
import { ReadingProgressBar } from "../../../components/guest/article/reading-progress-bar";
import { ShareButtons } from "../../../components/guest/article/share-buttons";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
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
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(`Saya baru membaca artikel "${article.title}" dan ingin berkonsultasi.`),
  );

  return (
    <GuestShell settings={settings}>
      <ReadingProgressBar />

      <article className="mx-auto w-full max-w-4xl px-4 py-10 md:px-8 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <a href="/" className="hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/articles" className="hover:text-foreground">
            {t("nav.articles")}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={`/articles?category=${article.category.slug}`}
            className="hover:text-foreground"
          >
            {article.category.name}
          </a>
        </nav>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
            <span className="font-medium text-primary">{article.category.name}</span>
            {published && (
              <>
                <span aria-hidden="true">•</span>
                <span>{published}</span>
              </>
            )}
            <span aria-hidden="true">•</span>
            <span>
              {article.readingMinutes} {t("common.minutes")}
            </span>
          </div>

          <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-foreground md:text-5xl">
            {article.title}
          </h1>

          {article.excerptPlain && (
            <p className="text-lg leading-relaxed text-muted-foreground">{article.excerptPlain}</p>
          )}
        </header>

        {article.cover && (
          <figure className="my-10 overflow-hidden bg-muted">
            <img
              src={mediaUrl(article.cover, 1600)}
              srcSet={mediaSrcSet(article.cover)}
              sizes="(max-width: 896px) 100vw, 896px"
              alt={article.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </figure>
        )}

        <div
          className="prose prose-stone prose-lg mt-10 max-w-none leading-relaxed text-foreground/90 prose-headings:font-serif prose-headings:font-normal prose-a:text-primary"
          dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
        />

        <div className="mt-12 border-t border-border pt-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <ShareButtons title={article.title} url={absoluteUrl} />

            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <IconBrandWhatsapp className="h-4 w-4" />
                {t("common.consultWhatsapp")}
              </a>
            ) : (
              <a
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {t("nav.contact")}
              </a>
            )}
          </div>
        </div>

        {relatedArticles.length > 0 && (
          <section className="mt-16 border-t border-border pt-12">
            <h2 className="mb-4 font-serif text-2xl font-normal text-foreground">
              Artikel Terkait
            </h2>
            <div>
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
