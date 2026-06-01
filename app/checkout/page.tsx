"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { getProduct } from "@/lib/catalog";

export default function CheckoutPage() {
  const { items, remove, clear, total } = useCart();
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const lines = items
    .map((i) => ({ ...i, product: getProduct(i.handle) }))
    .filter((l) => l.product);

  if (placedOrderId) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center">
        <div className="ember-glow rounded-2xl border border-border bg-card p-10 shadow-sm">
          <span className="label-mono text-ember">Order confirmed</span>
          <h1 className="mt-2 font-heading text-4xl tracking-tight text-foreground">
            Your coffee&apos;s on the way.
          </h1>
          <p className="mt-3 text-muted-foreground">
            This is a demo — no payment was processed. Your order ID is{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-foreground">
              {placedOrderId}
            </code>
            . Ask Remy “where&apos;s my order?” to track it.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground transition hover:brightness-110"
          >
            Back to the shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <span className="label-mono text-ember">Almost there</span>
      <h1 className="mb-8 mt-1 font-heading text-4xl tracking-tight">
        Checkout
      </h1>

      {lines.length === 0 ? (
        <div className="rounded-xl border border-border p-8 text-center">
          <p className="text-muted-foreground">Your bag is empty.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-full bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground transition hover:brightness-110"
          >
            Keep shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {lines.map((l) => (
              <li
                key={l.handle}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-heading tracking-tight">
                    {l.product!.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Qty {l.quantity} · ${l.product!.price} each
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-mono font-medium tabular-nums">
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

          <div className="flex items-center justify-between border-t border-border pt-6">
            <p className="text-lg font-semibold">Subtotal</p>
            <p className="font-mono text-lg font-semibold tabular-nums">
              ${total}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                clear();
                setPlacedOrderId(
                  `RE-${Math.floor(10000 + Math.random() * 89999)}`,
                );
              }}
              className="rounded-full bg-ember px-7 py-3 text-sm font-semibold text-ember-foreground shadow-sm transition hover:brightness-110"
            >
              Place order
            </button>
            <Link
              href="/"
              className="rounded-full px-6 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-secondary"
            >
              Keep shopping
            </Link>
          </div>

          <p className="text-xs text-muted-foreground">
            Demo only — “Place order” clears the bag and shows a fake success
            page. No payment is processed.
          </p>
        </div>
      )}
    </div>
  );
}
