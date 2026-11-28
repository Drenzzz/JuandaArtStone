import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

const CHARS = " .,:;░▒▓█";

function computeGrid(
  cols: number,
  rows: number,
  t: number,
  pointer: { x: number; y: number; active: boolean },
): string {
  const lines: string[] = [];
  for (let y = 0; y < rows; y += 1) {
    let row = "";
    for (let x = 0; x < cols; x += 1) {
      const nx = x / cols;
      const ny = y / rows;

      // Layered mineral strata wave
      const strata =
        Math.sin(ny * 7.5 + Math.cos(nx * 4.2 + t * 0.45) * 0.85 + t * 0.25) * 0.45 +
        Math.cos(nx * 6.0 - ny * 3.0 + t * 0.3) * 0.25 +
        0.5;

      let ripple = 0;
      if (pointer.active) {
        const dx = nx - pointer.x;
        const dy = (ny - pointer.y) * 0.65;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.42) {
          ripple = Math.sin(dist * 24 - t * 3.2) * (1 - dist / 0.42) * 0.45;
        }
      }

      const value = Math.max(0, Math.min(0.999, strata + ripple));
      const idx = Math.floor(value * CHARS.length);
      row += CHARS[idx] ?? " ";
    }
    lines.push(row);
  }
  return lines.join("\n");
}

export function AsciiStoneCanvas({
  cols = 44,
  rows = 12,
  className,
}: {
  cols?: number;
  rows?: number;
  className?: string;
}) {
  const preRef = useRef<HTMLPreElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const [staticFrame] = useState(() =>
    computeGrid(cols, rows, 1.2, { x: 0.5, y: 0.5, active: false }),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    let start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      if (preRef.current) {
        preRef.current.textContent = computeGrid(cols, rows, t, pointerRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [cols, rows]);

  return (
    <pre
      ref={preRef}
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
          y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className={cn(
        "select-none overflow-hidden font-mono text-[11px] leading-[1.15] tracking-[0.14em]",
        className,
      )}
    >
      {staticFrame}
    </pre>
  );
}
