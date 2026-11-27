import { IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../../lib/messages/id";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";
import { buttonVariants } from "../../ui/button";

export interface ProductInfoProps {
  name: string;
  absoluteUrl: string;
  category: { name: string; slug: string } | null;
  descriptionHtml: string | null;
  materialType: string | null;
  color: string | null;
  size: string | null;
  thickness: string | null;
  finish: string | null;
  usageHtml: string | null;
  whatsappNumber: string | null;
}

export function ProductInfo({
  name,
  absoluteUrl,
  category,
  descriptionHtml,
  materialType,
  color,
  size,
  thickness,
  finish,
  usageHtml,
  whatsappNumber,
}: ProductInfoProps) {
  const specs = [
    { label: t("product.materialType"), value: materialType },
    { label: t("product.color"), value: color },
    { label: t("product.size"), value: size },
    { label: t("product.thickness"), value: thickness },
    { label: t("product.finish"), value: finish },
  ].filter((s): s is { label: string; value: string } => Boolean(s.value && s.value.trim()));

  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildProductWhatsappMessage(name, absoluteUrl),
  );

  return (
    <div className="flex flex-col">
      {category && (
        <a
          href={`/catalog?category=${encodeURIComponent(category.slug)}`}
          className="inline-flex w-fit items-center bg-accent px-3 py-1.5 text-xs font-semibold tracking-wider text-accent-foreground uppercase hover:bg-muted"
        >
          {category.name}
        </a>
      )}

      <h1 className="mt-4 font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
        {name}
      </h1>

      {descriptionHtml && (
        <div
          className="prose prose-stone mt-6 max-w-none text-base leading-relaxed text-foreground/85"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />
      )}

      {waHref && (
        <div className="mt-8">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "min-h-12 w-full rounded-none px-8 text-sm font-semibold sm:w-auto",
            )}
          >
            <IconBrandWhatsapp className="size-5" />
            {t("common.askWhatsapp")}
          </a>
        </div>
      )}

      {(specs.length > 0 || usageHtml) && (
        <div className="mt-10 bg-card p-6">
          <h2 className="font-serif text-xl font-bold tracking-tight">
            {t("product.specifications")}
          </h2>

          {specs.length > 0 && (
            <dl className="mt-5 divide-y divide-border/70 text-sm">
              {specs.map((spec) => (
                <div key={spec.label} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{spec.label}</dt>
                  <dd className="text-right font-medium text-foreground tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {usageHtml && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-foreground">{t("product.usage")}</h3>
              <div
                className="prose prose-stone mt-2 max-w-none text-sm leading-relaxed text-foreground/80"
                dangerouslySetInnerHTML={{ __html: usageHtml }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
