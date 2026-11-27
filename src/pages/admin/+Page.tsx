import { IconArrowRight, IconMessage, IconPlus } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { PageWrapper } from "../../components/admin/page-wrapper";
import { TableSkeleton } from "../../components/admin/table-skeleton";
import { Badge } from "../../components/ui/badge";
import { buttonVariants } from "../../components/ui/button";
import { apiGet } from "../../lib/api-client";

interface StatsResponse {
  products: number;
  articles: number;
  projects: number;
  drafts: number;
  newInquiries: number;
  categories: number;
  recent: Array<{
    id: string;
    title: string;
    status: "draft" | "published";
    kind: "products" | "articles" | "portfolio";
    updatedAt: string;
  }>;
}

const KIND_LABEL: Record<string, string> = {
  products: "Produk",
  articles: "Artikel",
  portfolio: "Portofolio",
};

const KIND_HREF: Record<string, string> = {
  products: "/admin/products",
  articles: "/admin/articles",
  portfolio: "/admin/portfolio",
};

export default function Page() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => apiGet<StatsResponse>("/api/v1/admin/stats"),
  });

  const kpis = [
    { label: "Total produk", value: data?.products ?? 0 },
    { label: "Artikel", value: data?.articles ?? 0 },
    { label: "Portofolio", value: data?.projects ?? 0 },
    { label: "Draft tersimpan", value: data?.drafts ?? 0 },
    { label: "Inquiry baru", value: data?.newInquiries ?? 0, highlight: (data?.newInquiries ?? 0) > 0 },
    { label: "Total kategori", value: data?.categories ?? 0 },
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
            <p className="text-sm text-muted-foreground">
              Ringkasan katalog, konten terbit, dan pertanyaan pelanggan terbaru.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href="/admin/products" className={cn(buttonVariants({ variant: "default", size: "sm" }))}>
              <IconPlus className="size-4" />
              Kelola Produk
            </a>
            <a href="/admin/articles" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              Kelola Artikel
            </a>
            <a href="/admin/inquiries" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
              <IconMessage className="size-4" />
              Lihat Inquiries
            </a>
          </div>
        </div>

        {/* KPI strip datar tanpa icon circle atau shadow (app-screens.md §5) */}
        <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
          {kpis.map((item) => (
            <div key={item.label} className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
              <p
                className={cn(
                  "mt-2 text-2xl font-semibold tabular-nums",
                  item.highlight && "text-primary",
                )}
              >
                {isLoading ? "—" : item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">5 Konten Terakhir Diperbarui</h2>
          </div>
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton rows={5} cols={4} />
            </div>
          ) : !data?.recent || data.recent.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">Belum ada konten tersimpan.</p>
          ) : (
            <div className="divide-y divide-border">
              {data.recent.map((row) => (
                <a
                  key={`${row.kind}-${row.id}`}
                  href={KIND_HREF[row.kind]}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{row.title}</p>
                    <p className="text-xs text-muted-foreground">{KIND_LABEL[row.kind]}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge variant={row.status === "published" ? "default" : "outline"}>
                      {row.status === "published" ? "Terbit" : "Draft"}
                    </Badge>
                    <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                      {new Date(row.updatedAt).toLocaleDateString("id-ID")}
                    </span>
                    <IconArrowRight className="size-4 text-muted-foreground" />
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageWrapper>
  );
}
