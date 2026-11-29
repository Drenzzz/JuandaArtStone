import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../../../lib/gsap";
import { registerPageTransition } from "../../../lib/page-transition";

export default function PageTransitionOverlay({
  siteName = "Juanda Art Stone",
  logoUrl,
}: {
  siteName?: string;
  logoUrl?: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = ref.current;
    if (!overlay) return;
    if (prefersReducedMotion()) return;

    gsap.set(overlay, { autoAlpha: 0, yPercent: -100 });

    const unregister = registerPageTransition({
      leave: () =>
        new Promise<void>((resolve) => {
          gsap
            .timeline({ onComplete: resolve })
            .set(overlay, { autoAlpha: 1, yPercent: -100 })
            .to(overlay, { yPercent: 0, duration: 0.36, ease: "power3.inOut" });
        }),
      enter: () =>
        new Promise<void>((resolve) => {
          gsap
            .timeline({ onComplete: resolve })
            .to(overlay, { yPercent: 100, duration: 0.36, ease: "power3.inOut" })
            .set(overlay, { autoAlpha: 0 });
        }),
    });

    return unregister;
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ opacity: 0, visibility: "hidden" }}
      className="jas-mineral-dark-gradient pointer-events-none fixed inset-0 z-40 flex items-center justify-center text-[#f4ede3]"
    >
      <div className="flex items-center gap-3">
        {logoUrl && (
          <img
            src={logoUrl}
            alt=""
            className="size-9 shrink-0 rounded-lg object-contain"
          />
        )}
        <span className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
          {siteName}
        </span>
      </div>
    </div>
  );
}
