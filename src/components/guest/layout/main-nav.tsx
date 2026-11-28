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
  { href: "/articles", label: () => t("nav.articles") },
  { href: "/portfolio", label: () => t("nav.portfolio") },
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
    const onScroll = () => setScrolled(window.scrollY > 50);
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
          ? "bg-gradient-to-b from-black/80 to-transparent py-5 text-white"
          : "border-b border-border bg-background/95 py-3 text-foreground backdrop-blur-md",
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
              className="size-8 shrink-0 rounded object-contain"
            />
          )}
          <span>{siteName}</span>
        </a>

        <nav aria-label={t("nav.menu")} className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              urlPathname === item.href || urlPathname.startsWith(`${item.href}/`);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-xs font-bold tracking-[0.2em] uppercase transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active && "underline decoration-primary decoration-2 underline-offset-4",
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
                buttonVariants({ variant: isTransparent ? "secondary" : "default", size: "lg" }),
                "min-h-11 rounded-none px-5 text-xs font-semibold tracking-wider uppercase",
              )}
            >
              <IconBrandWhatsapp className="size-4" />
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
                      buttonVariants({ variant: "default", size: "lg" }),
                      "mt-4 min-h-11 w-full rounded-none",
                    )}
                  >
                    <IconBrandWhatsapp className="size-4" />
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
