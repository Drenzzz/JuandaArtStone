import { useEffect, useState } from "react";
import { IconBrandWhatsapp, IconMenu2 } from "@tabler/icons-react";
import { cn } from "cn";
import { usePageContext } from "vike-react/usePageContext";
import { Button, buttonVariants } from "../../ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../../ui/sheet";
import { t } from "../../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../../lib/whatsapp";

export interface MainNavProps {
  siteName: string;
  logoUrl?: string | null;
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
  overDarkHero?: boolean;
}

const NAV_ITEMS = [
  { href: "/catalog", label: () => t("nav.catalog") },
  { href: "/portfolio", label: () => t("nav.portfolio") },
  { href: "/articles", label: () => t("nav.articles") },
  { href: "/about", label: () => t("nav.about") },
  { href: "/contact", label: () => t("nav.contact") },
];

export function MainNav({
  siteName,
  logoUrl,
  whatsappNumber,
  whatsappMessage,
  overDarkHero = false,
}: MainNavProps) {
  const { urlPathname } = usePageContext();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isTransparent = overDarkHero && !scrolled;
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildGeneralWhatsappMessage(whatsappMessage),
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-200",
        isTransparent
          ? "bg-gradient-to-b from-black/75 to-transparent py-5 text-white"
          : scrolled
            ? "border-b border-border/80 bg-background py-3 text-foreground"
            : "bg-background/95 py-4 text-foreground",
      )}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 md:px-8">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {logoUrl && (
            <img
              src={logoUrl}
              alt={siteName}
              className="size-7 shrink-0 object-contain"
            />
          )}
          <span>{siteName}</span>
        </a>

        <nav aria-label={t("nav.menu")} className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              urlPathname === item.href || urlPathname.startsWith(`${item.href}/`);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isTransparent
                    ? "text-white/85 hover:text-white"
                    : "text-foreground/75 hover:text-foreground",
                  active &&
                    (isTransparent
                      ? "text-white underline decoration-white decoration-2 underline-offset-4"
                      : "text-foreground underline decoration-primary decoration-2 underline-offset-4"),
                )}
              >
                {item.label()}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "secondary", size: "default" }),
                "min-h-10 rounded-none px-4 text-xs font-semibold",
              )}
            >
              <IconBrandWhatsapp data-icon="inline-start" className="size-4" />
              {t("nav.whatsappCta")}
            </a>
          )}
        </div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("nav.menu")}
                  className={cn("min-h-11 min-w-11", isTransparent && "text-white hover:bg-white/10")}
                />
              }
            >
              <IconMenu2 className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="h-[100dvh] w-full max-w-sm bg-background text-foreground">
              <SheetHeader>
                <SheetTitle className="font-serif text-xl">{siteName}</SheetTitle>
              </SheetHeader>
              <nav aria-label={t("nav.menu")} className="flex flex-col gap-2 px-4 py-6">
                {NAV_ITEMS.map((item) => {
                  const active =
                    urlPathname === item.href || urlPathname.startsWith(`${item.href}/`);
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center text-base font-medium",
                        active && "text-primary underline decoration-primary decoration-2 underline-offset-4",
                      )}
                    >
                      {item.label()}
                    </a>
                  );
                })}
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "lg" }),
                      "mt-4 min-h-11 w-full rounded-none",
                    )}
                  >
                    <IconBrandWhatsapp data-icon="inline-start" className="size-4" />
                    {t("nav.whatsappCta")}
                  </a>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
