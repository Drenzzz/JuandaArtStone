import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
import { ProductGallery } from "../../../components/guest/product/product-gallery";
import { buttonVariants } from "../../../components/ui/button";
import { MagneticButton } from "../../../components/ui/magnetic-button";
import { mediaSrcSet, mediaUrl } from "../../../lib/cdn";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";
import type { data } from "./+data";

function scopeLabel(scope: string): string {
  switch (scope) {
    case "facade":
      return t("scope.facade");
    case "floor":
      return t("scope.floor");
    case "pool":
      return t("scope.pool");
    default:
      return t("scope.other");
  }
}

export default function Page() {
  const { settings, project, relatedProjects } =
    useData<Awaited<ReturnType<typeof data>>>();

  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(
      `Saya tertarik berkonsultasi mengenai proyek "${project.title}"${project.location ? ` (${project.location})` : ""}.`,
    ),
  );

  const details = [
    { label: "Lokasi", value: project.location || t("common.notProvided") },
    { label: "Tahun", value: project.year ? String(project.year) : t("common.notProvided") },
    { label: "Lingkup", value: scopeLabel(project.scope) },
    { label: "Kategori", value: project.category.name },
  ];

  return (
    <GuestShell settings={settings}>
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-24 pb-16 sm:px-6 md:pt-28 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm"
        >
          <a href="/" className="transition-colors hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/portfolio" className="transition-colors hover:text-foreground">
            {t("nav.portfolio")}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={`/portfolio?category=${project.category.slug}`}
            className="transition-colors hover:text-foreground"
          >
            {project.category.name}
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-foreground">
            {project.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <ProductGallery images={project.gallery} productName={project.title} />
          </div>

          <div className="flex flex-col lg:col-span-5">
            <a
              href={`/portfolio?category=${project.category.slug}`}
              className="inline-flex w-fit items-center rounded-full bg-secondary/12 px-3.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary/20"
            >
              {project.category.name}
            </a>

            <h1 className="mt-4 font-serif text-3xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>

            <div className="mt-6 rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                {details.map((item) => (
                  <div key={item.label}>
                    <dt className="text-xs font-medium text-muted-foreground">{item.label}</dt>
                    <dd className="mt-1 font-medium text-foreground tabular-nums">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {project.descriptionHtml && (
              <div
                className="prose prose-stone mt-6 max-w-none text-base leading-relaxed text-foreground/85"
                dangerouslySetInnerHTML={{ __html: project.descriptionHtml }}
              />
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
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
        </div>

        {relatedProjects.length > 0 && (
          <section className="mt-16 border-t border-border/70 pt-12 md:mt-20">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Proyek Lainnya
              </h2>
              <a
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline underline-offset-4"
              >
                Semua Proyek
                <IconArrowRight className="size-4" />
              </a>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProjects.map((item) => {
                const metaParts = [item.categoryName, item.year].filter(Boolean);
                return (
                  <a
                    key={item.id}
                    href={`/portfolio/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-border"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                      {item.primaryImage ? (
                        <img
                          src={mediaUrl(item.primaryImage, 800)}
                          srcSet={mediaSrcSet(item.primaryImage)}
                          sizes="(max-width: 768px) 100vw, 33vw"
                          alt={item.title}
                          width={item.primaryImage.width || 800}
                          height={item.primaryImage.height || 600}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted text-xs font-medium text-muted-foreground">
                          {item.categoryName}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-medium text-secondary">
                        {metaParts.join(" · ")}
                      </p>
                      <h3 className="mt-1 font-serif text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
                        {item.title}
                      </h3>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-muted-foreground">
                        <span className="truncate">{item.location || "Lihat detail proyek"}</span>
                        <IconArrowRight className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </GuestShell>
  );
}
