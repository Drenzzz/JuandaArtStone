import { lazy, Suspense, useEffect, useState } from "react";
import { domAnimation, LazyMotion } from "motion/react";
import type { PublicBusinessSettings } from "../../../database/drizzle/queries/public";
import { FloatingWhatsApp } from "./floating-whatsapp";
import { MainNav } from "./main-nav";
import { SiteFooter } from "./site-footer";
import { SkipLink } from "./skip-link";

const SmoothScroll = lazy(() => import("./smooth-scroll"));

export function GuestShell({
  settings,
  overDarkHero = false,
  children,
}: {
  settings: PublicBusinessSettings;
  overDarkHero?: boolean;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <div className="flex min-h-[100dvh] flex-col bg-background text-foreground">
        <SkipLink />
        {mounted && (
          <Suspense fallback={null}>
            <SmoothScroll />
          </Suspense>
        )}
        <MainNav
          siteName={settings.siteName}
          logoUrl={settings.logoUrl}
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappMessage}
          overDarkHero={overDarkHero}
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <FloatingWhatsApp
          whatsappNumber={settings.whatsappNumber}
          whatsappMessage={settings.whatsappMessage}
        />
      </div>
    </LazyMotion>
  );
}
