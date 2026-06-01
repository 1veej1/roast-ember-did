import Link from "next/link";
import { CartSheet } from "@/components/cart-sheet";

const NAV_LINKS = [
  { href: "/search", label: "All" },
  { href: "/search?category=beans", label: "Beans" },
  { href: "/search?category=equipment", label: "Equipment" },
  { href: "/search?category=subscriptions", label: "Subscriptions" },
  { href: "/search?category=accessories", label: "Accessories" },
];

function BeanMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <ellipse
        cx="12"
        cy="12"
        rx="7.5"
        ry="9.5"
        transform="rotate(32 12 12)"
        fill="var(--ember)"
      />
      <path
        d="M8 6.5C11 9 11 15 16 17.5"
        stroke="var(--background)"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <BeanMark />
          <span className="font-heading text-xl tracking-tight text-foreground">
            Roast<span className="text-ember"> &amp; </span>Ember
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted-foreground sm:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-ember"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <CartSheet />
      </div>
    </header>
  );
}
