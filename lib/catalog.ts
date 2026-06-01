export type Product = {
  handle: string;
  name: string;
  price: number;
  category: "beans" | "equipment" | "subscriptions" | "accessories";
  /** Roast level for coffee (light / medium / dark / decaf) or material for gear. */
  color: string;
  description: string;
  image: string;
  imageHue: number;
};

export const PRODUCTS: Product[] = [
  {
    handle: "ethiopia-yirgacheffe",
    name: "Yirgacheffe — Ethiopia",
    price: 21,
    category: "beans",
    color: "light",
    description:
      "Bright jasmine and bergamot over a silky lemon-tea body. Washed single-origin, roasted light to keep the florals intact.",
    image: "/products/ethiopia-yirgacheffe.jpg",
    imageHue: 38,
  },
  {
    handle: "colombia-huila",
    name: "Huila — Colombia",
    price: 19,
    category: "beans",
    color: "medium",
    description:
      "Caramel, red apple, and cocoa nib. A rounded everyday medium roast that drinks well black or with milk.",
    image: "/products/colombia-huila.jpg",
    imageHue: 26,
  },
  {
    handle: "sumatra-mandheling",
    name: "Mandheling — Sumatra",
    price: 20,
    category: "beans",
    color: "dark",
    description:
      "Earthy, full-bodied, low-acid. Dark chocolate and cedar with a syrupy finish. Built for a bold morning cup.",
    image: "/products/sumatra-mandheling.jpg",
    imageHue: 18,
  },
  {
    handle: "guatemala-antigua",
    name: "Antigua — Guatemala",
    price: 20,
    category: "beans",
    color: "medium",
    description:
      "Brown sugar, toasted almond, and a soft baking-spice finish. Balanced, dependable, endlessly drinkable.",
    image: "/products/guatemala-antigua.jpg",
    imageHue: 30,
  },
  {
    handle: "ember-espresso-blend",
    name: "Ember Espresso Blend",
    price: 18,
    category: "beans",
    color: "dark",
    description:
      "Our house espresso: fudgy dark-cherry sweetness under a thick crema. Pulls sweet, never bitter.",
    image: "/products/ember-espresso-blend.jpg",
    imageHue: 14,
  },
  {
    handle: "morning-house-blend",
    name: "Morning House Blend",
    price: 16,
    category: "beans",
    color: "medium",
    description:
      "An easy daily blend — milk chocolate, hazelnut, a clean nutty finish. The pot you reach for first.",
    image: "/products/morning-house-blend.jpg",
    imageHue: 32,
  },
  {
    handle: "cold-brew-blend",
    name: "Cold Brew Blend",
    price: 17,
    category: "beans",
    color: "dark",
    description:
      "Coarse-grind friendly, steeped cold for 18 hours. Smooth, sweet, chocolatey, and low-acid over ice.",
    image: "/products/cold-brew-blend.jpg",
    imageHue: 20,
  },
  {
    handle: "decaf-swiss-water",
    name: "Swiss Water Decaf",
    price: 18,
    category: "beans",
    color: "decaf",
    description:
      "Chemical-free Swiss Water process. Cocoa, roasted hazelnut, gentle body — all the ritual, none of the buzz.",
    image: "/products/decaf-swiss-water.jpg",
    imageHue: 24,
  },
  {
    handle: "burr-grinder",
    name: "Conical Burr Grinder",
    price: 149,
    category: "equipment",
    color: "steel",
    description:
      "40mm conical burrs with 30 grind settings, espresso to French press. Low-retention chamber, quiet motor.",
    image: "/products/burr-grinder.jpg",
    imageHue: 8,
  },
  {
    handle: "pour-over-dripper",
    name: "Ceramic Pour-Over Dripper",
    price: 34,
    category: "equipment",
    color: "ceramic",
    description:
      "Single-cup ceramic V-cone with spiral ribs for even extraction. Sits on any mug or carafe.",
    image: "/products/pour-over-dripper.jpg",
    imageHue: 28,
  },
  {
    handle: "gooseneck-kettle",
    name: "Gooseneck Pour Kettle",
    price: 89,
    category: "equipment",
    color: "steel",
    description:
      "Variable-temperature gooseneck kettle, 1°C control, 0.8L. The precise, slow pour that pour-over needs.",
    image: "/products/gooseneck-kettle.jpg",
    imageHue: 210,
  },
  {
    handle: "french-press",
    name: "Glass French Press",
    price: 39,
    category: "equipment",
    color: "glass",
    description:
      "8-cup borosilicate press with a stainless triple-filter screen. The fullest-bodied way to brew a batch.",
    image: "/products/french-press.jpg",
    imageHue: 200,
  },
  {
    handle: "aeropress-brewer",
    name: "Pressure Brewer",
    price: 45,
    category: "equipment",
    color: "black",
    description:
      "Lightweight immersion-plus-pressure brewer. A smooth rich cup or a punchy espresso-style shot in under two minutes.",
    image: "/products/aeropress-brewer.jpg",
    imageHue: 222,
  },
  {
    handle: "subscription-explorer",
    name: "Roaster's Subscription — Explorer",
    price: 24,
    category: "subscriptions",
    color: "light",
    description:
      "One 250g bag of a rotating single-origin, shipped fresh every two weeks. Pause, swap, or cancel anytime.",
    image: "/products/subscription-explorer.jpg",
    imageHue: 40,
  },
  {
    handle: "subscription-double",
    name: "Roaster's Subscription — Double",
    price: 44,
    category: "subscriptions",
    color: "medium",
    description:
      "Two 250g bags a fortnight — one house favorite, one roaster's pick. For households that go through it.",
    image: "/products/subscription-double.jpg",
    imageHue: 34,
  },
  {
    handle: "stoneware-mug",
    name: "Stoneware Mug — 12oz",
    price: 22,
    category: "accessories",
    color: "ceramic",
    description:
      "Hand-glazed 12oz stoneware with a thumb-rest handle. Keeps a pour-over hot and feels right in the hand.",
    image: "/products/stoneware-mug.jpg",
    imageHue: 30,
  },
  {
    handle: "storage-canister",
    name: "Vacuum Storage Canister",
    price: 32,
    category: "accessories",
    color: "steel",
    description:
      "Stainless airtight canister with a one-way CO₂ valve and date wheel. Keeps beans fresh for weeks.",
    image: "/products/storage-canister.jpg",
    imageHue: 210,
  },
  {
    handle: "paper-filters",
    name: "Pour-Over Filters — 100ct",
    price: 9,
    category: "accessories",
    color: "paper",
    description:
      "100 oxygen-bleached cone filters. No papery taste, fast flow, fully compostable.",
    image: "/products/paper-filters.jpg",
    imageHue: 36,
  },
];

export function getProduct(handle: string): Product | undefined {
  return PRODUCTS.find((p) => p.handle === handle);
}

export const CATEGORIES: Product["category"][] = [
  "beans",
  "equipment",
  "subscriptions",
  "accessories",
];

/** Roast levels used by the "Roast" filter row and the agent's color filter. */
export const ROASTS = ["light", "medium", "dark", "decaf"] as const;
