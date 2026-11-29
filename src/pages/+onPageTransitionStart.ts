import type { PageContextClient } from "vike/types";
import { playLeave } from "../lib/page-transition";

export async function onPageTransitionStart(pageContext: Partial<PageContextClient>) {
  if (
    pageContext.urlPathname?.startsWith("/admin") ||
    (typeof window !== "undefined" && pageContext.urlPathname === window.location.pathname)
  ) {
    return;
  }
  document.body.classList.add("page-transition");
  await playLeave();
}
