// Bridge between Vike's page-transition hooks (outside React) and the overlay
// component (inside React). Guest pages register handlers; admin pages skip.

type TransitionHandlers = {
  leave: () => Promise<void>;
  enter: () => Promise<void>;
};

let handlers: TransitionHandlers | null = null;
let leaving = false;
let skipNext = false;

export function skipNextPageTransition() {
  skipNext = true;
}

export function registerPageTransition(next: TransitionHandlers) {
  handlers = next;
  return () => {
    if (handlers === next) handlers = null;
  };
}

export async function playLeave() {
  if (skipNext) {
    skipNext = false;
    return;
  }
  if (!handlers) return;
  leaving = true;
  await handlers.leave();
}

export async function playEnter() {
  if (!handlers || !leaving) return;
  leaving = false;
  await handlers.enter();
}
