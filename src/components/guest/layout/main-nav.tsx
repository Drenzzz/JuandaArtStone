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
        "fixed inset-x-0 top-0 z-50 w-full transition-all duration-500 ease-in-out",
        isTransparent
          ? "bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5 text-white"
          : scrolled
            ? "border-b border-border/80 bg-background/90 py-3 text-foreground shadow-[0_8px_30px_-12px_rgba(0,0,0,0.14)] backdrop-blur-xl"
            : "border-b border-border/70 bg-background/95 py-3.5 text-foreground backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight transition-opacity duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {logoUrl && (
            <img
              src={logoUrl}
              alt={siteName}
              className="size-8 shrink-0 rounded-lg object-contain"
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
                  "group relative py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isTransparent
                    ? "text-white/85 hover:text-white"
                    : "text-foreground/75 hover:text-primary",
                  active && (isTransparent ? "text-white" : "text-primary"),
                )}
              >
                {item.label()}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-0.5 rounded-full bg-primary transition-all duration-300",
                    active ? "w-full" : "w-0 group-hover:w-full",
                  )}
                />
              </a>
            );
          })}
        </nav>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("nav.menu")}
                  className={cn(
                    "min-h-11 min-w-11 rounded-full",
                    isTransparent && "text-white hover:bg-white/10",
                  )}
                />
              }
            >
              <IconMenu2 className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="h-[100dvh] w-full max-w-sm bg-background text-foreground">
              <SheetHeader>
                <SheetTitle className="font-serif text-xl">{siteName}</SheetTitle>
              </SheetHeader>
              <nav aria-label={t("nav.menu")} className="flex flex-col gap-1.5 px-4 py-6">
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
                        "flex min-h-11 items-center rounded-xl px-3.5 text-base font-medium transition-colors",
                        active
                          ? "bg-muted font-semibold text-primary"
                          : "text-foreground/80 hover:bg-muted/60 hover:text-foreground",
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
                      "mt-4 min-h-11 w-full rounded-full",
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
