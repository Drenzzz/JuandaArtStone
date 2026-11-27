import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";

export function PageWrapper({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
