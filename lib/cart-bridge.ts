// Module-level singleton so non-React code (agent client-tool handlers) can
// drive the cart. CartProvider registers itself on mount and clears on unmount.

import type { CartItem } from "@/lib/cart";

export type CartBridge = {
  add: (handle: string, quantity?: number) => void;
  remove: (handle: string) => void;
  clear: () => void;
  getCount: () => number;
  getItems: () => CartItem[];
};

let bridge: CartBridge | null = null;

export function setCartBridge(next: CartBridge | null): void {
  bridge = next;
}

export function getCartBridge(): CartBridge | null {
  return bridge;
}

// Cart sheet open/close is owned by <CartSheet> local state; this bridge lets
// non-React handlers (agent client tools) flip it. CartSheet registers on mount.

export type CartSheetBridge = {
  open: () => void;
  close: () => void;
};

let sheetBridge: CartSheetBridge | null = null;

export function setCartSheetBridge(next: CartSheetBridge | null): void {
  sheetBridge = next;
}

export function getCartSheetBridge(): CartSheetBridge | null {
  return sheetBridge;
}
