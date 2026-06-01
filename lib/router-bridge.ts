// Module-level singleton so non-React code (agent client-tool handlers) can
// drive Next.js navigation. RouterBridge component registers itself on mount
// and clears on unmount.

export type RouterBridge = {
  push: (href: string) => void;
};

let bridge: RouterBridge | null = null;

export function setRouterBridge(next: RouterBridge | null): void {
  bridge = next;
}

export function getRouterBridge(): RouterBridge | null {
  return bridge;
}
