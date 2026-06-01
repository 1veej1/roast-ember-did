"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBagIcon } from "lucide-react";

import { useCart } from "@/lib/cart";
import { getProduct } from "@/lib/catalog";
import { setCartSheetBridge } from "@/lib/cart-bridge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function CartSheet() {
  const { items, count, total, remove } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setCartSheetBridge({
      open: () => setOpen(true),
      close: () => setOpen(false),
    });
    return () => setCartSheetBridge(null);
  }, []);

  const lines = items
    .map((i) => ({ ...i, product: getProduct(i.handle) }))
    .filter((l) => l.product);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        id="cart-button"
        className="relative inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"
      >
        <ShoppingBagIcon className="size-4" />
        Bag
        {count > 0 && (
          <span
            data-testid="cart-count"
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1.5 text-xs font-semibold text-ember-foreground"
          >
            {count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-heading tracking-tight">
            Your bag
          </SheetTitle>
          <SheetDescription>
            {count === 0
              ? "Your bag is empty."
              : `${count} item${count === 1 ? "" : "s"} ready to brew.`}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {lines.length === 0 ? null : (
            <ul className="divide-y divide-border">
              {lines.map((l) => (
                <li
                  key={l.handle}
                  className="flex items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {l.product!.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty {l.quantity} · ${l.product!.price} each
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-mono text-sm font-semibold tabular-nums">
                      ${l.product!.price * l.quantity}
                    </p>
                    <button
                      type="button"
                      onClick={() => remove(l.handle)}
                      className="text-xs text-muted-foreground underline transition-colors hover:text-ember"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <>
            <Separator />
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-sm font-medium">Subtotal</p>
              <p className="text-sm font-semibold tabular-nums">${total}</p>
            </div>
          </>
        )}

        <SheetFooter>
          <Link
            href="/checkout"
            onClick={(e) => {
              if (lines.length === 0) {
                e.preventDefault();
                return;
              }
              setOpen(false);
            }}
            aria-disabled={lines.length === 0}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 w-full text-sm",
              lines.length === 0 && "pointer-events-none opacity-50",
            )}
          >
            Checkout
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
