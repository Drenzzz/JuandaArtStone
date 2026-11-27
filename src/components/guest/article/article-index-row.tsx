import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import type { PublicArticleCard } from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";

function formatArticleDate(value: Date | string | null): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function ArticleIndexRow({ article }: { article: PublicArticleCard }) {
  const published = formatArticleDate(article.publishedAt);

  return (
    <a
      href={`/articles/${article.slug}`}
      className="group grid grid-cols-1 gap-5 border-b border-border/80 py-7 transition-colors hover:bg-muted/25 sm:grid-cols-12 sm:items-center sm:gap-7 sm:px-3"
    >
      <div className="sm:col-span-4">
        <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
          {article.cover ? (
            <img
              src={mediaUrl(article.cover, 800)}
              srcSet={mediaSrcSet(article.cover)}
              sizes="(max-width: 640px) 100vw, 320px"
              alt={article.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-secondary/60 px-4 text-center text-xs uppercase tracking-[0.16em] text-muted-foreground">
              {article.categoryName}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2.5 sm:col-span-8">
        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <span className="font-medium text-primary">{article.categoryName}</span>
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

        <h2 className="font-serif text-xl font-normal leading-snug tracking-tight text-foreground transition-transform duration-300 group-hover:translate-x-1 md:text-2xl">
          {article.title}
        </h2>

        {article.excerptPlain && (
          <p className="line-clamp-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {article.excerptPlain}
          </p>
        )}

        <span className="pt-1 text-xs font-medium uppercase tracking-[0.14em] text-primary">
          {t("common.readMore")} →
        </span>
      </div>
    </a>
  );
}
