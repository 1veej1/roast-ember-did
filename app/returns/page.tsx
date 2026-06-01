import Link from "next/link";

export const metadata = {
  title: "Returns & Freshness — Roast & Ember",
};

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <span className="label-mono text-ember">Our promise</span>
      <h1 className="mt-1 font-heading text-4xl tracking-tight">
        Returns &amp; freshness
      </h1>
      <div className="mt-8 space-y-6 text-muted-foreground">
        <p>
          Coffee is roasted to order and shipped within 48 hours, so every bag
          lands fresh. If a bag arrives stale, damaged, or just isn&apos;t your
          cup, tell us within 30 days and we&apos;ll re-roast or refund it — no
          questions asked.
        </p>
        <ul className="space-y-3">
          <li className="border-l-2 border-ember pl-4">
            <span className="font-medium text-foreground">Beans &amp; subscriptions.</span>{" "}
            30-day taste guarantee. Pause, swap, or cancel a subscription anytime
            from your account.
          </li>
          <li className="border-l-2 border-ember pl-4">
            <span className="font-medium text-foreground">Equipment &amp; accessories.</span>{" "}
            30-day returns on unused gear, plus a 1-year manufacturer warranty.
          </li>
          <li className="border-l-2 border-ember pl-4">
            <span className="font-medium text-foreground">Free shipping.</span>{" "}
            On every order over $40.
          </li>
        </ul>
        <p>
          Not sure where to start? Ask Remy, our concierge in the bottom-right
          corner — she&apos;ll point you to the right roast.
        </p>
      </div>
      <Link
        href="/search"
        className="mt-10 inline-block rounded-full bg-ember px-6 py-3 text-sm font-semibold text-ember-foreground transition hover:brightness-110"
      >
        Back to the shelf
      </Link>
    </div>
  );
}
