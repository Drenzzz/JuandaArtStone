import type {
  PublicArticleCard,
  PublicProductCard,
  PublicProjectCard,
} from "../../../database/drizzle/queries/public";
import { t } from "../../../lib/messages/id";
import { ProductCard } from "../catalog/product-card";

export function RelatedContent({
  products,
  articles,
  projects,
}: {
  products: PublicProductCard[];
  articles: PublicArticleCard[];
  projects: PublicProjectCard[];
}) {
  if (products.length === 0 && articles.length === 0 && projects.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16">
      {products.length > 0 && (
        <section>
          <h2 className="font-serif text-3xl font-bold tracking-tight">
            {t("product.relatedProducts")}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {(articles.length > 0 || projects.length > 0) && (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          {projects.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-bold tracking-tight">
                {t("product.relatedProjects")}
              </h2>
              <div className="mt-6 flex flex-col gap-4">
                {projects.slice(0, 2).map((pj) => (
                  <a
                    key={pj.id}
                    href={`/portfolio/${pj.slug}`}
                    className="block bg-card p-5 transition-colors hover:bg-muted/60"
                  >
                    <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
                      {pj.categoryName}
                      {pj.location ? ` · ${pj.location}` : ""}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold">{pj.title}</h3>
                  </a>
                ))}
              </div>
            </section>
          )}

          {articles.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl font-bold tracking-tight">
                {t("product.relatedArticles")}
              </h2>
              <div className="mt-6 flex flex-col gap-4">
                {articles.slice(0, 2).map((ar) => (
                  <a
                    key={ar.id}
                    href={`/articles/${ar.slug}`}
                    className="block bg-card p-5 transition-colors hover:bg-muted/60"
                  >
                    <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
                      {ar.categoryName} · {ar.readingMinutes} menit baca
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold">{ar.title}</h3>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
