import Image from "next/image";
import type { Product } from "@/lib/catalog";

export function ProductImage({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const a = `hsl(${product.imageHue} 45% 72%)`;
  const b = `hsl(${(product.imageHue + 24) % 360} 55% 42%)`;
  return (
    <div
      className={`relative flex aspect-square w-full items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
      aria-label={product.name}
    >
      <Image
        src={product.image}
        alt={product.name}
        fill
        sizes="(min-width: 1024px) 25vw, 50vw"
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
  );
}
