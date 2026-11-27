import { useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "system";

function resolveTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "dark") return "dark";
  if (mode === "light") return "light";
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function applyTheme(mode: ThemeMode): "light" | "dark" {
  const resolved = resolveTheme(mode);
  if (typeof document === "undefined") return resolved;
  const root = document.documentElement;
  root.setAttribute("data-surface", "admin");
  root.classList.toggle("dark", resolved === "dark");
  return resolved;
}

export function useAdminTheme() {
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("theme");
    const initial: ThemeMode =
      saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
    setTheme(initial);
    setResolvedTheme(applyTheme(initial));

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const current = window.localStorage.getItem("theme");
      if (!current || current === "system") {
        setResolvedTheme(applyTheme("system"));
      }
    };
    mql.addEventListener("change", onChange);
    return () => {
      mql.removeEventListener("change", onChange);
      document.documentElement.classList.remove("dark");
      document.documentElement.removeAttribute("data-surface");
    };
  }, []);

  function updateTheme(next: ThemeMode) {
    setTheme(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", next);
    }
    setResolvedTheme(applyTheme(next));
  }

  function toggleTheme() {
    updateTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  return { theme, resolvedTheme, setTheme: updateTheme, toggleTheme };
}
