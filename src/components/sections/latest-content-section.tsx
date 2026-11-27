import { IconArrowRight } from "@tabler/icons-react";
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
  return (
    <>
      {projects.length > 0 && (
        <section className="bg-muted/50 py-20 md:py-28">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <h2 className="font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
                {t("home.portfolioTitle")}
              </h2>
              <a
                href="/portfolio"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
              >
                {t("nav.portfolio")}
                <IconArrowRight className="size-4" />
              </a>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {projects.slice(0, 3).map((project) => {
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
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
                          {t("common.noPhotoYet")}
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-sm font-medium text-secondary">
                        {project.categoryName}
                        {project.location ? ` · ${project.location}` : ""}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-bold group-hover:text-primary">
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

      {articles.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 py-20 md:px-8 md:py-28">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
              {t("home.articlesTitle")}
            </h2>
            <a
              href="/articles"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4"
            >
              {t("nav.articles")}
              <IconArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {articles.slice(0, 3).map((article) => {
              const img = article.cover ? mediaUrl(article.cover, 800) : null;
              return (
                <a key={article.id} href={`/articles/${article.slug}`} className="group block">
                  {img && (
                    <div className="aspect-[16/10] overflow-hidden bg-muted">
                      <img
                        src={img}
                        alt={article.title}
                        width={800}
                        height={500}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="mt-4">
                    <p className="text-sm font-medium text-secondary">
                      {article.categoryName} · {article.readingMinutes} menit baca
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-bold group-hover:text-primary">
                      {article.title}
                    </h3>
                    {article.excerptPlain && (
                      <p className="mt-2 line-clamp-2 text-base leading-relaxed text-foreground/75">
                        {article.excerptPlain}
                      </p>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
