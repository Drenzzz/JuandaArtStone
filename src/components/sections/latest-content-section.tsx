import { useState } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { PublicArticleCard, PublicProjectCard } from "../../database/drizzle/queries/public";
import { mediaUrl } from "../../lib/cdn";
import { t } from "../../lib/messages/id";

export function LatestContentSection({
  projects,
  articles,
}: {
  projects: PublicProjectCard[];
  articles: PublicArticleCard[];
}) {
  const visibleProjects = projects.slice(0, 3);
  const visibleArticles = articles.slice(0, 3);
  const [hoveredArticleId, setHoveredArticleId] = useState<string | null>(
    visibleArticles[0]?.id ?? null,
  );

  const previewArticle =
    visibleArticles.find((a) => a.id === hoveredArticleId) ??
    visibleArticles.find((a) => a.cover) ??
    visibleArticles[0];
  const previewCoverUrl = previewArticle?.cover ? mediaUrl(previewArticle.cover, 800) : null;

  return (
    <>
      {visibleProjects.length > 0 && (
        <section className="bg-muted/40 py-14 md:py-20">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-4xl">
                {t("home.portfolioTitle")}
              </h2>
              <a
                href="/portfolio"
                className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
              >
                {t("nav.portfolio")}
                <IconArrowRight className="size-4" />
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {visibleProjects.map((project) => {
                const img = project.primaryImage ? mediaUrl(project.primaryImage, 800) : null;
                return (
                  <a
                    key={project.id}
                    href={`/portfolio/${project.slug}`}
                    className="group block bg-card"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-muted">
                      {img ? (
                        <img
                          src={img}
                          alt={project.primaryImage?.altText || project.title}
                          width={800}
                          height={500}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                          {t("common.noPhotoYet")}
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-medium text-secondary">
                        {project.categoryName}
                        {project.location ? ` · ${project.location}` : ""}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-bold tracking-tight group-hover:text-primary">
                        {project.title}
                      </h3>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {visibleArticles.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-14 md:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-4xl">
              {t("home.articlesTitle")}
            </h2>
            <a
              href="/articles"
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
            >
              {t("nav.articles")}
              <IconArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            <div className="hidden md:col-span-4 md:block">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                {previewCoverUrl ? (
                  <img
                    src={previewCoverUrl}
                    alt={previewArticle?.title || t("home.articlesTitle")}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="h-full w-full object-cover transition-opacity duration-300"
                  />
                ) : (
                  <div className="flex h-full w-full items-end bg-[#2e2a27] p-5 text-[#f5efe6]">
                    <span className="font-serif text-xl font-bold leading-snug">
                      {previewArticle?.title ?? t("home.articlesTitle")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="divide-y divide-border/80 border-t border-b border-border/80 md:col-span-7 md:col-start-6">
              {visibleArticles.map((article) => {
                const isActive = previewArticle?.id === article.id;
                return (
                  <a
                    key={article.id}
                    href={`/articles/${article.slug}`}
                    onMouseEnter={() => setHoveredArticleId(article.id)}
                    onFocus={() => setHoveredArticleId(article.id)}
                    className="group flex items-start justify-between gap-6 py-4 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-secondary">
                        {article.categoryName} · {article.readingMinutes} menit baca
                      </p>
                      <h3
                        className={cn(
                          "mt-1 font-serif text-xl font-bold tracking-tight transition-colors",
                          isActive ? "text-primary" : "text-foreground group-hover:text-primary",
                        )}
                      >
                        {article.title}
                      </h3>
                      {article.excerptPlain && (
                        <p className="mt-1 line-clamp-1 max-w-xl text-sm text-foreground/75">
                          {article.excerptPlain}
                        </p>
                      )}
                    </div>
                    <IconArrowRight className="mt-2 size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
