import Link from "next/link";
import { CATEGORIES, PRODUCTS, ROASTS, type Product } from "@/lib/catalog";
import { ProductGrid } from "@/components/product-grid";

type SearchParams = Promise<{
  category?: string;
  price_max?: string;
  color?: string;
  q?: string;
}>;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const filtered = PRODUCTS.filter((p) => matches(p, sp));
  const activeFilters = [
    sp.category,
    sp.color && `${sp.color} roast`,
    sp.price_max && `≤ $${sp.price_max}`,
    sp.q && `"${sp.q}"`,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-10 flex flex-col gap-6">
        <div>
          <span className="label-mono text-ember">Browse</span>
          <h1 className="mt-1 font-heading text-4xl tracking-tight">
            The whole shelf
          </h1>
        </div>

        <div className="flex flex-col gap-3">
          <FilterRow label="Category">
            <FilterLink
              label="All"
              href="/search"
              active={activeFilters.length === 0}
            />
            {CATEGORIES.map((c) => (
              <FilterLink
                key={c}
                label={c}
                href={`/search?category=${c}`}
                active={sp.category === c}
              />
            ))}
          </FilterRow>

          <FilterRow label="Roast">
            {ROASTS.map((r) => (
              <FilterLink
                key={r}
                label={r}
                href={`/search?color=${r}`}
                active={sp.color === r}
              />
            ))}
          </FilterRow>

          <FilterRow label="Price">
            <FilterLink
              label="Under $20"
              href="/search?price_max=20"
              active={sp.price_max === "20"}
            />
            <FilterLink
              label="Under $50"
              href="/search?price_max=50"
              active={sp.price_max === "50"}
            />
          </FilterRow>
        </div>

        {activeFilters.length > 0 && (
          <p className="text-sm text-muted-foreground">
            Showing {filtered.length} of {PRODUCTS.length} ·{" "}
            {activeFilters.join(" · ")}
          </p>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          Nothing matches these filters.{" "}
          <Link href="/search" className="text-ember underline">
            Clear filters
          </Link>
          .
        </p>
      ) : (
        <ProductGrid products={filtered} />
      )}
    </div>
  );
}

function matches(p: Product, sp: Awaited<SearchParams>): boolean {
  if (sp.category && p.category !== sp.category) return false;
  if (sp.color && p.color.toLowerCase() !== sp.color.toLowerCase()) return false;
  if (sp.price_max) {
    const max = Number(sp.price_max);
    if (Number.isFinite(max) && p.price > max) return false;
  }
  if (sp.q) {
    const q = sp.q.toLowerCase();
    const hay = `${p.name} ${p.description} ${p.category} ${p.color}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="label-mono w-20 shrink-0 text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}

function FilterLink({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full bg-ember px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-ember-foreground"
          : "rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:border-ember hover:text-ember"
      }
    >
      {label}
    </Link>
  );
}
