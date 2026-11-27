import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function PageTransitionOverlay() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    const tween = gsap.fromTo(
      el,
      { yPercent: 0 },
      { yPercent: -100, duration: 0.42, ease: "power2.inOut", clearProps: "transform" },
    );

    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 -translate-y-full bg-foreground"
    />
  );
}
