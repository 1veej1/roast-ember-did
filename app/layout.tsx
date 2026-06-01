import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/header";
import { RouterBridge } from "@/components/router-bridge";
import { AgentEmbed } from "@/components/agent-embed";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Roast & Ember — Specialty Coffee, Roasted to Order",
  description:
    "Single-origin beans, house blends, and brew gear — with Remy, a D-ID avatar concierge who finds, filters, and orders for you, hands-free.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <RouterBridge />
          <Header />
          <main className="flex-1">{children}</main>
          <footer
            className="mt-24"
            style={{
              background: "oklch(0.205 0.026 44)",
              color: "oklch(0.92 0.016 84)",
            }}
          >
            <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-14">
              <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
                <div>
                  <p className="font-heading text-3xl tracking-tight">
                    Roast<span className="text-ember"> &amp; </span>Ember
                  </p>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed opacity-70">
                    Small-batch coffee roasted to order in the city. Ask Remy,
                    our concierge in the corner, and she&apos;ll pour you into
                    the right bag.
                  </p>
                </div>
                <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  <a href="/search?category=beans" className="hover:text-ember">
                    Beans
                  </a>
                  <a
                    href="/search?category=equipment"
                    className="hover:text-ember"
                  >
                    Equipment
                  </a>
                  <a
                    href="/search?category=subscriptions"
                    className="hover:text-ember"
                  >
                    Subscriptions
                  </a>
                  <a href="/returns" className="hover:text-ember">
                    Returns
                  </a>
                </nav>
              </div>
              <div
                className="flex flex-col gap-2 border-t pt-6 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between"
                style={{ borderColor: "oklch(0.92 0.02 80 / 14%)" }}
              >
                <p>© Roast &amp; Ember · Demo storefront for D-ID agent tools.</p>
                <p className="label-mono opacity-80">Roasted to order</p>
              </div>
            </div>
          </footer>
        </CartProvider>
        <AgentEmbed />
      </body>
    </html>
  );
}
