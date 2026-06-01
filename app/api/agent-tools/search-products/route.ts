import { NextResponse } from "next/server";
import { PRODUCTS, type Product } from "@/lib/catalog";

const DEFAULT_LIMIT = 3;
const MAX_LIMIT = 10;

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "for", "with", "to", "of", "in", "on", "at",
  "is", "are", "be", "want", "need", "looking", "show", "find", "get", "give",
  "some", "any", "that", "this", "those", "these", "have", "has", "would",
  "like", "please", "can", "you", "me", "my", "i",
]);

type Boost = {
  tokens: string[];
  categories?: Product["category"][];
  handles?: string[];
  weight: number;
  signal: string;
};

const KEYWORD_BOOSTS: Boost[] = [
  {
    tokens: ["espresso", "strong", "bold", "rich", "intense", "punchy", "crema"],
    handles: ["ember-espresso-blend", "sumatra-mandheling", "cold-brew-blend"],
    weight: 5,
    signal: "bold & dark",
  },
  {
    tokens: ["bright", "fruity", "floral", "citrus", "lemon", "jasmine", "acidic", "tea", "delicate"],
    handles: ["ethiopia-yirgacheffe"],
    weight: 5,
    signal: "bright & floral",
  },
  {
    tokens: ["smooth", "balanced", "everyday", "daily", "easy", "mild", "approachable"],
    handles: ["colombia-huila", "guatemala-antigua", "morning-house-blend"],
    weight: 4,
    signal: "smooth & balanced",
  },
  {
    tokens: ["chocolate", "chocolatey", "cocoa", "nutty", "caramel", "sweet", "almond", "hazelnut"],
    handles: ["guatemala-antigua", "morning-house-blend", "ember-espresso-blend", "sumatra-mandheling"],
    weight: 3,
    signal: "chocolatey & nutty",
  },
  {
    tokens: ["decaf", "decaffeinated", "caffeine", "evening", "night"],
    handles: ["decaf-swiss-water"],
    weight: 5,
    signal: "decaf",
  },
  {
    tokens: ["cold", "iced", "summer", "refreshing", "coldbrew"],
    handles: ["cold-brew-blend"],
    weight: 5,
    signal: "cold brew",
  },
  {
    tokens: ["gift", "present", "treat", "giftable"],
    categories: ["subscriptions"],
    handles: ["storage-canister", "stoneware-mug", "subscription-explorer"],
    weight: 4,
    signal: "giftable",
  },
  {
    tokens: ["subscription", "subscribe", "monthly", "fortnight", "fortnightly", "club", "recurring"],
    categories: ["subscriptions"],
    weight: 6,
    signal: "subscription",
  },
  {
    tokens: ["brew", "brewing", "pourover", "pour", "drip", "chemex", "dripper", "filter", "filters", "v60"],
    handles: ["pour-over-dripper", "gooseneck-kettle", "paper-filters"],
    weight: 5,
    signal: "pour-over kit",
  },
  {
    tokens: ["grind", "grinder", "burr", "ground"],
    handles: ["burr-grinder"],
    weight: 6,
    signal: "grinding",
  },
  {
    tokens: ["press", "immersion", "plunger"],
    handles: ["french-press"],
    weight: 5,
    signal: "french press",
  },
  {
    tokens: ["travel", "portable", "camping", "compact", "trip"],
    handles: ["aeropress-brewer"],
    weight: 5,
    signal: "travel brewer",
  },
  {
    tokens: ["kettle", "gooseneck", "spout"],
    handles: ["gooseneck-kettle"],
    weight: 5,
    signal: "precision kettle",
  },
  {
    tokens: ["mug", "cup", "drinkware"],
    handles: ["stoneware-mug"],
    weight: 4,
    signal: "drinkware",
  },
  {
    tokens: ["equipment", "gear", "brewer", "machine", "kit", "tools"],
    categories: ["equipment"],
    weight: 4,
    signal: "brew gear",
  },
  {
    tokens: ["fresh", "storage", "airtight", "canister", "store", "keep"],
    handles: ["storage-canister"],
    weight: 4,
    signal: "keeps beans fresh",
  },
];

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "invalid_body", message: "Request body must be a JSON object" },
      { status: 400 },
    );
  }

  const query = (body as { query?: unknown }).query;
  if (typeof query !== "string" || query.trim() === "") {
    return NextResponse.json(
      {
        error: "invalid_query",
        message: "query is required and must be a non-empty string",
      },
      { status: 400 },
    );
  }

  const limitRaw = (body as { limit?: unknown }).limit;
  let limit = DEFAULT_LIMIT;
  if (limitRaw !== undefined) {
    if (
      typeof limitRaw !== "number" ||
      !Number.isInteger(limitRaw) ||
      limitRaw < 1 ||
      limitRaw > MAX_LIMIT
    ) {
      return NextResponse.json(
        {
          error: "invalid_limit",
          message: `limit must be an integer between 1 and ${MAX_LIMIT}`,
        },
        { status: 400 },
      );
    }
    limit = limitRaw;
  }

  const products = scoreCatalog(query)
    .slice(0, limit)
    .map(({ product, signals }) => ({
      handle: product.handle,
      name: product.name,
      price: product.price,
      image: product.image,
      reason: buildReason(product, signals),
    }));

  return NextResponse.json({ products });
}

type ScoredProduct = { product: Product; score: number; signals: string[] };

function scoreCatalog(query: string): ScoredProduct[] {
  const normalized = query.toLowerCase();
  const tokens = normalized
    .split(/[^a-z0-9$]+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  const priceCap = parsePriceCap(normalized);

  return PRODUCTS.map((product) => {
    const haystack =
      `${product.name} ${product.description} ${product.category} ${product.color}`.toLowerCase();
    const signals: string[] = [];
    let score = 0;

    for (const boost of KEYWORD_BOOSTS) {
      const hit = boost.tokens.some((t) => tokens.includes(t));
      if (!hit) continue;
      const matches =
        (boost.categories?.includes(product.category) ?? false) ||
        (boost.handles?.includes(product.handle) ?? false);
      if (matches) {
        score += boost.weight;
        if (!signals.includes(boost.signal)) signals.push(boost.signal);
      }
    }

    if (
      tokens.some(
        (t) => product.category.includes(t) || t.includes(product.category),
      )
    ) {
      score += 4;
      if (!signals.includes(product.category)) signals.push(product.category);
    }

    if (tokens.includes(product.color)) {
      score += 3;
      if (!signals.includes(product.color)) signals.push(product.color);
    }

    for (const t of tokens) {
      if (haystack.includes(t)) score += 2;
    }

    if (priceCap !== null) {
      if (product.price <= priceCap) {
        score += 2;
        signals.push(`under $${priceCap}`);
      } else {
        score -= 4;
      }
    }

    return { product, score, signals };
  })
    .filter((s) => s.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.product.handle.localeCompare(b.product.handle),
    );
}

function parsePriceCap(query: string): number | null {
  const match = query.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/);
  return match ? Number(match[1]) : null;
}

function buildReason(product: Product, signals: string[]): string {
  const summary = product.description.split(/[.!]/)[0].trim();
  if (signals.length === 0) {
    return `${summary}.`;
  }
  const top = signals.slice(0, 2).join(" + ");
  return `Matches ${top}: ${summary}.`;
}
