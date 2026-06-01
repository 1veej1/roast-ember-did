"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getProduct } from "@/lib/catalog";
import { setCartBridge } from "@/lib/cart-bridge";

export type CartItem = {
  handle: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  add: (handle: string, quantity?: number) => void;
  remove: (handle: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "roast-ember-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // Hydrate after mount so SSR and first client render agree on `items`.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const add = useCallback((handle: string, quantity: number = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.handle === handle);
      if (existing) {
        return prev.map((i) =>
          i.handle === handle ? { ...i, quantity: i.quantity + quantity } : i,
        );
      }
      return [...prev, { handle, quantity }];
    });
  }, []);

  const remove = useCallback((handle: string) => {
    setItems((prev) => prev.filter((i) => i.handle !== handle));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const itemsRef = useRef<CartItem[]>(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    setCartBridge({
      add,
      remove,
      clear,
      getCount: () =>
        itemsRef.current.reduce((sum, i) => sum + i.quantity, 0),
      getItems: () => itemsRef.current,
    });
    return () => setCartBridge(null);
  }, [add, remove, clear]);

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const total = useMemo(
    () =>
      items.reduce((sum, i) => {
        const p = getProduct(i.handle);
        return sum + (p?.price ?? 0) * i.quantity;
      }, 0),
    [items],
  );

  const value = useMemo(
    () => ({ items, count, total, add, remove, clear }),
    [items, count, total, add, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
