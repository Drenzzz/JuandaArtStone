import { useEffect, useRef } from "react";
import { IconArrowRight, IconBrandWhatsapp } from "@tabler/icons-react";
import { cn } from "cn";
import { gsap, prefersReducedMotion } from "../../lib/gsap";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import { AsciiStoneCanvas } from "../ui/ascii-stone-canvas";
import { buttonVariants } from "../ui/button";
import { MagneticButton } from "../ui/magnetic-button";

export function HeroSection({
  whatsappNumber,
  whatsappMessage,
}: {
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
}) {
  const rootRef = useRef<HTMLElement>(null);

  const waHref = buildWhatsappUrl(
    whatsappNumber,
    buildGeneralWhatsappMessage(whatsappMessage),
  );

  useEffect(() => {
    if (!rootRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.to(".hero-media", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-frame", { scale: 0.985, opacity: 0.85, duration: 0.8 })
        .from(".hero-title", { yPercent: 105, opacity: 0, duration: 0.9 }, "-=0.6")
        .from(".hero-copy", { y: 18, opacity: 0, duration: 0.7 }, "-=0.5")
        .from(".hero-cta", { y: 14, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.45")
        .from(".hero-ascii", { opacity: 0, duration: 0.7 }, "-=0.4");
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="bg-background pt-20 pb-8 text-foreground sm:pt-24 sm:pb-10"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="hero-frame relative flex min-h-[74dvh] items-end overflow-hidden rounded-3xl bg-neutral-950 text-white">
          <div className="hero-media absolute inset-0 z-0">
            <img
              src="/images/hero-stone.jpg"
              alt="Galeri batu alam andesit dan travertine Juanda Art Stone"
              width={1920}
              height={1080}
              fetchPriority="high"
              className="h-full w-full scale-110 object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-neutral-950/90 via-neutral-950/45 to-neutral-950/15"
            />
          </div>

          <div className="relative z-10 flex w-full flex-col justify-between gap-8 p-6 sm:p-10 lg:flex-row lg:items-end lg:p-14">
            <div className="max-w-2xl">
              <div className="overflow-hidden">
                <h1 className="hero-title font-serif text-4xl leading-[1.02] font-bold tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
                  {t("brand.heroTitle")}
                </h1>
              </div>

              <p className="hero-copy mt-4 max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
                {t("brand.heroSubtitle")}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <div className="hero-cta">
                  <MagneticButton>
                    <a
                      href="/catalog"
                      className={cn(
                        buttonVariants({ variant: "default", size: "lg" }),
                        "min-h-11 rounded-full px-6 text-sm font-semibold",
                      )}
                    >
                      {t("common.viewCatalog")}
                      <IconArrowRight className="size-4" />
                    </a>
                  </MagneticButton>
                </div>

                {waHref && (
                  <div className="hero-cta">
                    <MagneticButton>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          "min-h-11 rounded-full border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white",
                        )}
                      >
                        <IconBrandWhatsapp className="size-4" />
                        {t("common.askWhatsapp")}
                      </a>
                    </MagneticButton>
                  </div>
                )}
              </div>
            </div>

            <div className="hero-ascii hidden rounded-2xl border border-white/15 bg-neutral-950/55 p-4 backdrop-blur-sm lg:block">
              <AsciiStoneCanvas
                cols={30}
                rows={7}
                className="text-white/55 transition-colors hover:text-white/80"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
