import { notFound } from "next/navigation";
import Link from "next/link";
import { getProduct, PRODUCTS } from "@/lib/catalog";
import { ProductImage } from "@/components/product-image";
import { AddToCartButton } from "@/components/add-to-cart-button";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ handle: p.handle }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = getProduct(handle);
  if (!product) notFound();

  const isConsumable =
    product.category === "beans" || product.category === "subscriptions";

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link
        href="/search"
        className="mb-8 inline-block text-sm text-muted-foreground transition-colors hover:text-ember"
      >
        ← Back to the shelf
      </Link>
      <div className="grid gap-12 lg:grid-cols-2">
        <div className="group overflow-hidden rounded-2xl border border-border shadow-sm">
          <ProductImage product={product} />
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <p className="label-mono text-ember">
              {product.category} · {product.color}
              {isConsumable ? " roast" : ""}
            </p>
            <h1 className="mt-3 font-heading text-4xl tracking-tight text-foreground">
              {product.name}
            </h1>
            <p className="mt-3 font-mono text-2xl font-medium tabular-nums text-foreground">
              ${product.price}
              {product.category === "subscriptions" ? (
                <span className="text-base text-muted-foreground"> / cycle</span>
              ) : isConsumable ? (
                <span className="text-base text-muted-foreground"> / 250g</span>
              ) : null}
            </p>
          </div>
          <p className="text-lg leading-relaxed text-muted-foreground">
            {product.description}
          </p>
          <div className="flex gap-3">
            <AddToCartButton handle={product.handle} />
            <Link
              href="/checkout"
              className="rounded-full border border-foreground/25 px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-foreground hover:text-background"
            >
              View cart
            </Link>
          </div>
          <ul className="mt-4 space-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
            <li>Free shipping on orders over $40.</li>
            <li>
              {isConsumable
                ? "Roasted to order — ships within 48 hours."
                : "In stock — ships within 48 hours."}
            </li>
            <li>
              {isConsumable
                ? "Whole bean, or ground to your brew method on request."
                : "30-day returns and a 1-year warranty."}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
