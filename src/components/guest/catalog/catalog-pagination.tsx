import { cn } from "cn";
import { t } from "../../../lib/messages/id";

function pageHref(page: number, query: { q: string; category: string; sort: string }) {
  const sp = new URLSearchParams();
  if (query.category) sp.set("category", query.category);
  if (query.q) sp.set("q", query.q);
  if (query.sort && query.sort !== "newest") sp.set("sort", query.sort);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}

export function CatalogPagination({
  page,
  totalPages,
  query,
}: {
  page: number;
  totalPages: number;
  query: { q: string; category: string; sort: string };
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <a
          href={pageHref(page - 1, query)}
          className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t("common.previous")}
        </a>
      )}
      {pages.map((p) => (
        <a
          key={p}
          href={pageHref(p, query)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-medium tabular-nums transition-colors",
            p === page
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border/80 bg-card hover:bg-muted",
          )}
        >
          {p}
        </a>
      ))}
      {page < totalPages && (
        <a
          href={pageHref(page + 1, query)}
          className="inline-flex min-h-11 items-center rounded-full border border-border/80 bg-card px-5 text-sm font-medium transition-colors hover:bg-muted"
        >
          {t("common.next")}
        </a>
      )}
    </nav>
  );
}
