import type { Product } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        No products match these filters.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <div
          key={p.handle}
          className="animate-reveal"
          style={{ animationDelay: `${Math.min(i, 7) * 55}ms` }}
        >
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}
