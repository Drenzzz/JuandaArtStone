import { IconArrowRight } from "@tabler/icons-react";
import type { PublicArticleCard } from "../../../database/drizzle/queries/public";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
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
  const metaParts = [published, `${article.readingMinutes} ${t("common.minutes")}`].filter(Boolean);

  return (
    <a
      href={`/articles/${article.slug}`}
      className="group grid grid-cols-1 gap-5 rounded-2xl border border-border/70 bg-card/80 p-4 transition-colors hover:border-border hover:bg-card sm:grid-cols-12 sm:items-center sm:gap-6 sm:p-5"
    >
      <div className="sm:col-span-4 lg:col-span-3">
        <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted">
          {article.cover ? (
            <img
              src={mediaUrl(article.cover, 800)}
              srcSet={mediaSrcSet(article.cover)}
              sizes="(max-width: 640px) 100vw, 320px"
              alt={article.title}
              width={article.cover.width || 800}
              height={article.cover.height || 500}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted px-4 text-center text-xs font-medium text-muted-foreground">
              {article.categoryName}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-2.5 sm:col-span-8 lg:col-span-9">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="rounded-full bg-secondary/12 px-3 py-0.5 text-secondary">
            {article.categoryName}
          </span>
          <span className="tabular-nums">{metaParts.join(" · ")}</span>
        </div>

        <h2 className="font-serif text-xl leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-primary md:text-2xl">
          {article.title}
        </h2>

        {article.excerptPlain && (
          <p className="line-clamp-2 max-w-2xl text-sm leading-relaxed text-foreground/75">
            {article.excerptPlain}
          </p>
        )}

        <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-primary">
          {t("common.readMore")}
          <IconArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
