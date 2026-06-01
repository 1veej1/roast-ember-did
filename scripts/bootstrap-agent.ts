// One-shot bootstrapper: POSTs the 8 tools and the agent against the D-ID REST API.
//
// Usage: D_ID_API_KEY=... npx tsx scripts/bootstrap-agent.ts
//
// Env:
//   D_ID_API_KEY  (required)
//   D_ID_API_BASE (default https://api.d-id.com)
//   DEMO_BASE_URL (default http://localhost:3000) — server-tool config.url base

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const apiKey = process.env.D_ID_API_KEY;
// Use `||` not `??` so an empty string from .env.local falls back to the default.
const apiBase = process.env.D_ID_API_BASE || "https://api.d-id.com";
const demoBaseUrl = process.env.DEMO_BASE_URL || "http://localhost:3000";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const promptPath = resolve(scriptDir, "agent-instructions.md");
const instructions = readFileSync(promptPath, "utf8");
console.error(`✓ prompt loaded (${instructions.length} chars)`);

type ClientToolConfig = { type: "client" };
type ServerToolConfig = {
  type: "server";
  url: string;
  method: string;
  headers: Record<string, string>;
};

type ToolPayload = {
  name: string;
  description: string;
  schema: { parameters: Record<string, unknown> };
  config: ClientToolConfig | ServerToolConfig;
  provider: string;
};

const toolPayloads: ToolPayload[] = [
  {
    name: "add_to_cart",
    description:
      "Add a product to the customer's bag on the Roast & Ember storefront. Use when the customer wants to buy or save an item. The bag counter updates visibly on screen.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          product_handle: {
            type: "string",
            description:
              "URL slug of the product (e.g. 'ethiopia-yirgacheffe'). Must match a real product handle from the catalog.",
          },
          quantity: {
            type: "integer",
            description: "Number of units to add. Defaults to 1.",
            minimum: 1,
          },
        },
        required: ["product_handle"],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "apply_filter",
    description:
      "Filter the product shelf by category, price range, or roast. The grid re-renders live on screen when applied.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          filter_type: {
            type: "string",
            enum: ["category", "price_max", "color"],
            description: "Which dimension to filter by.",
          },
          value: {
            type: "string",
            description:
              "Filter value. For 'category' use a category slug ('beans', 'equipment', 'subscriptions', 'accessories'). For 'price_max' use a number as string (e.g. '20'). For 'color' use a roast level ('light', 'medium', 'dark', 'decaf') or a gear material.",
          },
        },
        required: ["filter_type", "value"],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "open_product",
    description:
      "Navigate the customer to a specific product detail page. Use when the customer asks to see, view, or learn more about a product.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          product_handle: {
            type: "string",
            description: "URL slug of the product to open.",
          },
        },
        required: ["product_handle"],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "view_cart",
    description:
      "Open the bag drawer in place to show the customer what's in their bag, without leaving the current page. Use when the customer asks 'what's in my bag', 'show me my bag', or wants to confirm contents before checkout.",
    schema: {
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "start_checkout",
    description:
      "Send the customer to the checkout page. Use only after the cart has at least one item.",
    schema: {
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "highlight_element",
    description:
      "Visually point the customer at a UI element by drawing a pulsing ring around it for ~3 seconds. Use to draw attention to a button, link, or section while explaining it.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          selector: {
            type: "string",
            description:
              "CSS selector of the element to highlight (e.g. 'a[href=\"/returns\"]', '#cart-button').",
          },
          label: {
            type: "string",
            description: "Optional caption shown next to the highlight.",
          },
        },
        required: ["selector"],
      },
    },
    config: { type: "client" },
    provider: "roast-ember",
  },
  {
    name: "search_products",
    description:
      "Search the Roast & Ember catalog by a natural-language query — product name, tasting notes, roast, category, vibe, or constraints like 'under $20'. Returns up to 'limit' matching products with `handle`, name, price, and a short reason. Use the returned `handle` as the input to `add_to_cart` or `open_product`. This is the only way to discover product handles — there is no embedded catalog in your context.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description:
              "Free-text description of what the customer is looking for, or the product they named.",
          },
          limit: {
            type: "integer",
            description: "Max number of products to return. Defaults to 3.",
            minimum: 1,
            maximum: 10,
          },
        },
        required: ["query"],
      },
    },
    config: {
      type: "server",
      url: `${demoBaseUrl}/api/agent-tools/search-products`,
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    provider: "roast-ember",
  },
  {
    name: "get_order_status",
    description:
      "Look up the shipping and delivery status of a customer's order. Returns current status, carrier, tracking number, and estimated delivery date.",
    schema: {
      parameters: {
        type: "object",
        properties: {
          order_id: {
            type: "string",
            description: "The order ID, e.g. 'RE-12345'.",
          },
        },
        required: ["order_id"],
      },
    },
    config: {
      type: "server",
      url: `${demoBaseUrl}/api/agent-tools/get-order-status`,
      method: "POST",
      headers: { "Content-Type": "application/json" },
    },
    provider: "roast-ember",
  },
];

const agentPayload = {
  preview_name: "Roast & Ember Concierge",
  preview_thumbnail:
    "https://expressive-avatars-dev.d-id.com/PUBLIC_D-ID/mia_elegant/avt_TJ0Tq5/avatar_assets/thumbnail.png",
  presenter: {
    type: "expressive",
    presenter_id: "public_mia_elegant@avt_TJ0Tq5",
    thumbnail:
      "https://expressive-avatars-dev.d-id.com/PUBLIC_D-ID/mia_elegant/avt_TJ0Tq5/avatar_assets/thumbnail.png",
    is_greenscreen: true,
    background: {},
    sentiments: [
      { id: "snt_ci0aSY", sentiment: "Friendly" },
      { id: "snt_ZeI7Rv", sentiment: "Professional" },
      { id: "snt_CQFGFd", sentiment: "Empathetic" },
      { id: "snt_0NinZl", sentiment: "Excited" },
      { id: "snt_yp4Imd", sentiment: "Frustrated" },
    ],
    voice: {
      type: "elevenlabs",
      voice_id: "yV421IFuyZtM5nbmHxOl",
      access: "private",
      language: "English",
    },
  },
  llm: {
    provider: "openai",
    model: "gpt-4.1",
    template: "assistant",
    temperature: 0.5,
    instructions,
    prompt_customization: {
      role: "Barista Concierge",
      personality: "Warm and Knowledgeable",
      knowledge_source: "base_knowledge",
      prompt_knowledge: "",
    },
  },
  greetings: [
    "Hey! I'm Remy, your barista at Roast & Ember. Tell me how you like your coffee and I'll find your bag, filter the shelf, or take you to checkout.",
    "Hi! I'm Remy. Bright and fruity, or bold and dark? Tell me the vibe and I'll pour you into the right beans.",
    "Welcome to Roast & Ember! I'm Remy. Want a recommendation, a grinder, or a quick checkout? I'll handle it.",
  ],
  starter_message: [
    "Find me a bright, fruity light roast",
    "Show me espresso beans under $20",
    "What grinder do you recommend?",
    "Where's my last order?",
  ],
  triggers: {},
  assets: [],
  vision: { enabled: true },
  version: 2,
  embed: true,
  access: "private",
};

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error(`POST ${path} → ${res.status}\n${text}`);
    process.exit(1);
  }
  return (await res.json()) as T;
}

async function main() {
  if (!apiKey) {
    console.error("Missing D_ID_API_KEY — snapshot written but skipping API calls.");
    process.exit(1);
  }
  const toolIds: string[] = [];
  for (const payload of toolPayloads) {
    const { id } = await postJson<{ id: string }>("/tools", payload);
    toolIds.push(id);
    console.error(`✓ ${payload.name} → ${id}`);
  }

  const agent = await postJson<{ id: string }>("/agents", {
    ...agentPayload,
    tools: { items: toolIds.map((tool_id) => ({ tool_id })) },
  });
  console.error(`✓ agent → ${agent.id}`);

  console.log(`NEXT_PUBLIC_DID_AGENT_ID=${agent.id}`);
  console.log(`NEXT_PUBLIC_DID_CLIENT_KEY=<paste_from_studio>`);
}

main();
