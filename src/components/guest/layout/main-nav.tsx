import { useEffect, useState } from "react";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import { AnimatePresence, m } from "motion/react";
import { usePageContext } from "vike-react/usePageContext";
import { Button } from "../../ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "../../ui/sheet";
import { t } from "../../../lib/messages/id";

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

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { x: -28, opacity: 0 },
  show: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 300, damping: 26 } as const,
  },
};

export function MainNav({
  siteName,
  logoUrl,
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

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 w-full transition-all duration-500 ease-in-out",
        isTransparent
          ? "bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5 text-white"
          : scrolled
            ? "border-b border-border/60 bg-background/85 py-3 text-foreground shadow-[0_8px_30px_-12px_rgba(0,0,0,0.15)] backdrop-blur-xl"
            : "border-b border-border/50 bg-background/90 py-4 text-foreground backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="relative z-50 inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight transition-opacity duration-300 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                  "group relative py-2 text-xs font-bold tracking-[0.2em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isTransparent
                    ? "text-white/90 drop-shadow-sm hover:text-white"
                    : "text-foreground/70 hover:text-primary",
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
                    "relative z-50 h-11 w-11 rounded-full transition-colors",
                    isTransparent && !open && "text-white hover:bg-white/20",
                  )}
                />
              }
            >
              {open ? <IconX className="size-6" /> : <IconMenu2 className="size-6" />}
            </SheetTrigger>

            <SheetContent
              side="left"
              showCloseButton={false}
              className="flex h-[100dvh] w-full max-w-none flex-col items-start justify-center border-none bg-background/90 p-0 backdrop-blur-2xl data-[side=left]:w-full data-[side=left]:sm:max-w-none"
            >
              <SheetTitle className="sr-only">{siteName}</SheetTitle>
              <SheetClose
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("common.close")}
                    className="absolute top-4 right-4 h-11 w-11 rounded-full bg-muted text-foreground"
                  />
                }
              >
                <IconX className="size-6" />
              </SheetClose>

              <AnimatePresence>
                {open && (
                  <m.nav
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    exit="hidden"
                    aria-label={t("nav.menu")}
                    className="flex w-full flex-col items-start gap-6 px-10"
                  >
                    {NAV_ITEMS.map((item) => {
                      const active =
                        urlPathname === item.href || urlPathname.startsWith(`${item.href}/`);
                      return (
                        <m.div key={item.href} variants={itemVariants}>
                          <a
                            href={item.href}
                            onClick={() => setOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "block py-1 text-3xl font-bold tracking-[0.06em] uppercase transition-colors duration-300",
                              active
                                ? "text-primary"
                                : "text-foreground hover:text-primary",
                            )}
                          >
                            {item.label()}
                          </a>
                        </m.div>
                      );
                    })}
                  </m.nav>
                )}
              </AnimatePresence>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
