import Link from "next/link";
import Image from "next/image";
import { PRODUCTS, CATEGORIES } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-grid";

export default function Home() {
  return (
    <div>
      {/* ---- hero ---------------------------------------------------- */}
      <section className="ember-glow relative overflow-hidden border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          <div className="flex flex-col items-start">
            <span
              className="label-mono animate-reveal text-ember"
              style={{ animationDelay: "0ms" }}
            >
              Single-origin · Roasted to order
            </span>
            <h1
              className="animate-reveal mt-6 max-w-2xl text-5xl leading-[0.98] text-foreground sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "80ms" }}
            >
              Coffee with
              <br />a <span className="ember-underline">backbone.</span>
            </h1>
            <p
              className="animate-reveal mt-6 max-w-md text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "160ms" }}
            >
              Single-origin beans, house blends, and the gear to brew them
              properly. Tell Remy — our concierge, bottom-right — what you&apos;re
              in the mood for and shop the whole shelf hands-free.
            </p>
            <div
              className="animate-reveal mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: "240ms" }}
            >
              <Link
                href="/search?category=beans"
                className="rounded-full bg-ember px-7 py-3 text-sm font-semibold text-ember-foreground shadow-sm transition hover:brightness-110"
              >
                Shop beans
              </Link>
              <Link
                href="/search"
                className="rounded-full border border-foreground/25 px-7 py-3 text-sm font-semibold text-foreground transition hover:bg-foreground hover:text-background"
              >
                Browse all
              </Link>
            </div>
            <p
              className="animate-reveal label-mono mt-8 text-muted-foreground"
              style={{ animationDelay: "320ms" }}
            >
              18 fresh SKUs · Free shipping over $40 · Ships in 48h
            </p>
          </div>

          {/* collage */}
          <div
            className="animate-fade relative mx-auto aspect-[4/5] w-full max-w-md"
            style={{ animationDelay: "200ms" }}
          >
            <div className="absolute inset-0 rotate-2 overflow-hidden rounded-2xl border border-border shadow-xl">
              <Image
                src="/hero.jpg"
                alt="A fresh pour, steaming"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 w-2/5 -rotate-3 overflow-hidden rounded-xl border-4 border-background shadow-lg">
              <div className="relative aspect-square">
                <Image
                  src="/products/ember-espresso-blend.jpg"
                  alt="Ember Espresso Blend beans"
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="absolute -right-3 top-6 rotate-3 rounded-full bg-background/90 px-4 py-2 shadow-md backdrop-blur">
              <span className="label-mono text-ember">Today&apos;s pour</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---- category strip ----------------------------------------- */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-border sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              href={`/search?category=${c}`}
              className="group px-6 py-6 transition-colors hover:bg-secondary"
            >
              <span className="label-mono text-muted-foreground group-hover:text-ember">
                Shop
              </span>
              <span className="mt-1 block font-heading text-xl capitalize tracking-tight">
                {c}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---- grid --------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex items-baseline justify-between">
          <div>
            <span className="label-mono text-ember">The shelf</span>
            <h2 className="mt-1 font-heading text-3xl tracking-tight">
              This week&apos;s roast
            </h2>
          </div>
          <Link
            href="/search"
            className="text-sm text-muted-foreground transition-colors hover:text-ember"
          >
            View all →
          </Link>
        </div>
        <ProductGrid products={PRODUCTS} />
      </section>
    </div>
  );
}
