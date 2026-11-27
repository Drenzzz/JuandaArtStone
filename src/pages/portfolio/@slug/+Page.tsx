import { IconBrandWhatsapp } from "@tabler/icons-react";
import { useData } from "vike-react/useData";
import { GuestShell } from "../../../components/guest/layout/guest-shell";
import { ProductGallery } from "../../../components/guest/product/product-gallery";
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
      `Saya tertarik berkonsultasi mengenai proyek "${project.title}" (${project.location}).`,
    ),
  );

  return (
    <GuestShell settings={settings}>
      <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-8 md:py-16">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <a href="/" className="hover:text-foreground">
            {t("nav.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="/portfolio" className="hover:text-foreground">
            {t("nav.portfolio")}
          </a>
          <span aria-hidden="true">/</span>
          <a href={`/portfolio?category=${project.category.slug}`} className="hover:text-foreground">
            {project.category.name}
          </a>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <ProductGallery images={project.gallery} productName={project.title} />
          </div>

          <div className="space-y-8 lg:col-span-5">
            <header className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                {project.category.name}
              </p>
              <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-foreground md:text-4xl">
                {project.title}
              </h1>
            </header>

            <dl className="grid grid-cols-2 gap-4 border-y border-border py-5 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Lokasi</dt>
                <dd className="mt-1 font-medium text-foreground">{project.location}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Tahun</dt>
                <dd className="mt-1 font-medium text-foreground">{project.year}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Lingkup</dt>
                <dd className="mt-1 font-medium text-foreground">{scopeLabel(project.scope)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Kategori</dt>
                <dd className="mt-1 font-medium text-foreground">{project.category.name}</dd>
              </div>
            </dl>

            <div
              className="prose prose-stone max-w-none text-base leading-relaxed text-foreground/85"
              dangerouslySetInnerHTML={{ __html: project.descriptionHtml }}
            />

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <IconBrandWhatsapp className="h-4 w-4" />
                  {t("common.consultWhatsapp")}
                </a>
              )}
              <a
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {t("nav.contact")}
              </a>
            </div>
          </div>
        </div>

        {relatedProjects.length > 0 && (
          <section className="mt-20 border-t border-border pt-12">
            <h2 className="mb-8 font-serif text-2xl font-normal text-foreground">
              Proyek Lainnya
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {relatedProjects.map((item) => (
                <a
                  key={item.id}
                  href={`/portfolio/${item.slug}`}
                  className="group block border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                    {item.primaryImage ? (
                      <img
                        src={mediaUrl(item.primaryImage, 800)}
                        srcSet={mediaSrcSet(item.primaryImage)}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-muted text-xs uppercase tracking-[0.16em] text-muted-foreground">
                        {item.categoryName}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5 p-5">
                    <p className="text-xs uppercase tracking-[0.14em] text-primary">
                      {item.categoryName} • {item.year}
                    </p>
                    <h3 className="font-serif text-lg font-normal text-foreground">{item.title}</h3>
                    <p className="text-xs text-muted-foreground">{item.location}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </GuestShell>
  );
}
