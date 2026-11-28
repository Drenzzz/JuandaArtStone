import { IconArrowDown, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../../lib/messages/id";
import { buildProductWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";
import { buttonVariants } from "../../ui/button";
import { MagneticButton } from "../../ui/magnetic-button";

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
          className="inline-flex w-fit items-center rounded-full bg-secondary/12 px-3.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary/20"
        >
          {category.name}
        </a>
      )}

      <h1 className="mt-4 font-serif text-3xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        {name}
      </h1>

      {descriptionHtml && (
        <div
          className="prose prose-stone mt-5 max-w-none text-base leading-relaxed text-foreground/85"
          dangerouslySetInnerHTML={{ __html: descriptionHtml }}
        />
      )}

      <div className="mt-7 flex flex-wrap items-center gap-3">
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
          href="#inquiry-section"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "min-h-11 rounded-full px-6 text-sm font-semibold",
          )}
        >
          {t("contact.submitButton")}
          <IconArrowDown className="size-4" />
        </a>
      </div>

      {(specs.length > 0 || usageHtml) && (
        <div className="mt-8 rounded-2xl border border-border/70 bg-card p-6 sm:p-7">
          <h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
            {t("product.specifications")}
          </h2>

          {specs.length > 0 && (
            <dl className="mt-4 divide-y divide-border/70 text-sm">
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
            <div className={cn(specs.length > 0 ? "mt-5 border-t border-border/70 pt-5" : "mt-4")}>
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
