import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.handle}`}
      className="group block overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-foreground/5"
    >
      <div className="relative">
        <ProductImage product={product} />
        <span className="label-mono absolute left-3 top-3 rounded-full border border-border bg-background/85 px-2.5 py-1 capitalize text-foreground backdrop-blur">
          {product.color}
        </span>
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate font-heading text-base tracking-tight text-foreground">
            {product.name}
          </p>
          <p className="label-mono mt-1 text-muted-foreground">
            {product.category}
          </p>
        </div>
        <p className="shrink-0 rounded-md bg-secondary px-2 py-1 font-mono text-sm font-medium tabular-nums text-foreground">
          ${product.price}
        </p>
      </div>
    </Link>
  );
}
