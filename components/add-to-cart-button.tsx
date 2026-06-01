"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";

export function AddToCartButton({ handle }: { handle: string }) {
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        add(handle, 1);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1500);
      }}
      className="rounded-full bg-ember px-7 py-3 text-sm font-semibold text-ember-foreground shadow-sm transition hover:brightness-110"
    >
      {justAdded ? "Added to bag ✓" : "Add to bag"}
    </button>
  );
}
