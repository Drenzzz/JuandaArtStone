import { playEnter } from "../lib/page-transition";

export async function onPageTransitionEnd() {
  await playEnter();
  document.body.classList.remove("page-transition");
}
