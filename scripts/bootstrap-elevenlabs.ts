// One-shot bootstrapper: creates 8 tools and an agent on ElevenLabs Conversational AI.
//
// Parallel to scripts/bootstrap-agent.ts (which targets D-ID). Reads the same
// agent prompt from scripts/agent-instructions.md so persona, routing, and
// canonical flow stay in sync across platforms.
//
// Flow:
//   1. POST each tool to /v1/convai/tools, collect the returned tool IDs.
//   2. POST /v1/convai/agents/create with `prompt.tool_ids` referencing them.
// The legacy inline `prompt.tools` shape may still work but is on the way out;
// if 11labs rejects this shape, the fallback is to drop the create-tool step
// and inline `tools` under `prompt` instead.
//
// After the agent is created the script prints next-step instructions for
// wiring the 11labs agent_id + API key into D-ID Studio. The storefront only
// loads the D-ID embed; D-ID's backend proxies the conversation to ElevenLabs,
// so no env var on the storefront side references the 11labs agent.
//
// Usage: ELEVENLABS_API_KEY=... npx tsx scripts/bootstrap-elevenlabs.ts
//
// Env:
//   ELEVENLABS_API_KEY  (required) — sent as `xi-api-key` header
//   ELEVENLABS_API_BASE (default https://api.elevenlabs.io)
//   ELEVENLABS_VOICE_ID (default cjVigY5qzO86Huf0OWal — swap for any voice)
//   ELEVENLABS_LLM      (default gpt-4.1)
//   DEMO_BASE_URL       (default http://localhost:3000) — webhook tool url base.
//                        For a real deployment, set this to the public URL of
//                        the storefront so 11labs can reach the server-tool
//                        endpoints.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const apiKey = process.env.ELEVENLABS_API_KEY;
// Use `||` not `??` so empty strings from .env.local fall back to defaults.
const apiBase = process.env.ELEVENLABS_API_BASE || "https://api.elevenlabs.io";
const voiceId = process.env.ELEVENLABS_VOICE_ID || "cjVigY5qzO86Huf0OWal";
const llm = process.env.ELEVENLABS_LLM || "gpt-4.1";
const demoBaseUrl = process.env.DEMO_BASE_URL || "http://localhost:3000";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const promptPath = resolve(scriptDir, "agent-instructions.md");
const instructions = readFileSync(promptPath, "utf8");
console.error(`✓ prompt loaded (${instructions.length} chars)`);

type ClientTool = {
  type: "client";
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  expects_response: boolean;
};

type WebhookTool = {
  type: "webhook";
  name: string;
  description: string;
  api_schema: {
    url: string;
    method: "POST";
    request_body_schema: Record<string, unknown>;
  };
};

type Tool = ClientTool | WebhookTool;

const tools: Tool[] = [
  {
    type: "client",
    name: "add_to_cart",
    description:
      "Add a product to the customer's bag on the Roast & Ember storefront. Use when the customer wants to buy or save an item. The bag counter updates visibly on screen.",
    parameters: {
      type: "object",
      properties: {
        product_handle: {
          type: "string",
          description:
            "URL slug of the product (e.g. 'ethiopia-yirgacheffe'). Must come from a `search_products` result.",
        },
        quantity: {
          type: "integer",
          description: "Number of units to add. Defaults to 1.",
          minimum: 1,
        },
      },
      required: ["product_handle"],
    },
    expects_response: true,
  },
  {
    type: "client",
    name: "apply_filter",
    description:
      "Filter the product shelf by category, price range, or roast. The grid re-renders live on screen when applied.",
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
    expects_response: true,
  },
  {
    type: "client",
    name: "open_product",
    description:
      "Navigate the customer to a specific product detail page. Use when the customer asks to see, view, or learn more about a product.",
    parameters: {
      type: "object",
      properties: {
        product_handle: {
          type: "string",
          description: "URL slug of the product to open (from a `search_products` result).",
        },
      },
      required: ["product_handle"],
    },
    expects_response: true,
  },
  {
    type: "client",
    name: "view_cart",
    description:
      "Open the bag drawer in place to show the customer what's in their bag, without leaving the current page. Use when the customer asks 'what's in my bag', 'show me my bag', or wants to confirm contents before checkout.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
    expects_response: true,
  },
  {
    type: "client",
    name: "start_checkout",
    description:
      "Send the customer to the checkout page. Use only after the cart has at least one item.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
    },
    expects_response: true,
  },
  {
    type: "client",
    name: "highlight_element",
    description:
      "Visually point the customer at a UI element by drawing a pulsing ring around it for ~3 seconds. Use to draw attention to a button, link, or section while explaining it.",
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
    expects_response: true,
  },
  {
    type: "webhook",
    name: "search_products",
    description:
      "Search the Roast & Ember catalog by a natural-language query — product name, tasting notes, roast, category, vibe, or constraints like 'under $20'. Returns up to 'limit' matching products with `handle`, name, price, and a short reason. Use the returned `handle` as the input to `add_to_cart` or `open_product`. This is the only way to discover product handles — there is no embedded catalog in your context.",
    api_schema: {
      url: `${demoBaseUrl}/api/agent-tools/search-products`,
      method: "POST",
      request_body_schema: {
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
  },
  {
    type: "webhook",
    name: "get_order_status",
    description:
      "Look up the shipping and delivery status of a customer's order. Returns current status, carrier, tracking number, and estimated delivery date.",
    api_schema: {
      url: `${demoBaseUrl}/api/agent-tools/get-order-status`,
      method: "POST",
      request_body_schema: {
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
  },
];

function buildAgentBody(toolIds: string[]) {
  return {
    name: "Remy — Roast & Ember Concierge",
    conversation_config: {
      agent: {
        first_message:
          "Hey! I'm Remy, your barista at Roast & Ember. Tell me how you like your coffee and I'll find your bag, filter the shelf, or take you to checkout.",
        language: "en",
        prompt: {
          prompt: instructions,
          llm,
          tool_ids: toolIds,
        },
      },
      tts: {
        voice_id: voiceId,
        model_id: "eleven_flash_v2",
      },
    },
  };
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`POST ${path} → ${res.status}\n${text}`);
    process.exit(1);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    console.error(`POST ${path} → response was not JSON:\n${text}`);
    process.exit(1);
  }
}

async function main() {
  if (!apiKey) {
    console.error("Missing ELEVENLABS_API_KEY");
    process.exit(1);
  }

  const toolIds: string[] = [];
  for (const tool of tools) {
    const created = await postJson<{ id?: string; tool_id?: string }>(
      "/v1/convai/tools",
      { tool_config: tool },
    );
    const id = created.id ?? created.tool_id;
    if (!id) {
      console.error(
        `Tool create returned no id for ${tool.name}: ${JSON.stringify(created)}`,
      );
      process.exit(1);
    }
    toolIds.push(id);
    console.error(`✓ ${tool.name} → ${id}`);
  }

  const agent = await postJson<{ agent_id?: string }>(
    "/v1/convai/agents/create",
    buildAgentBody(toolIds),
  );
  const agentId = agent.agent_id;
  if (!agentId) {
    console.error(
      `Created agent but response had no agent_id: ${JSON.stringify(agent)}`,
    );
    process.exit(1);
  }

  console.error(`✓ agent → ${agentId}`);
  console.error("");
  console.error("Next steps:");
  console.error("  1. Open D-ID Studio: https://studio.d-id.com/");
  console.error("  2. In the left side panel, click 'Apps' and choose the");
  console.error("     ElevenLabs agent integration.");
  console.error(`  3. Paste this agent_id: ${agentId}`);
  console.error("  4. Paste your ELEVENLABS_API_KEY — D-ID encrypts it server-side");
  console.error("     and it never reaches the browser.");
  console.error("  5. Copy the D-ID agent_id + client_key from Studio into .env.local:");
  console.error("        NEXT_PUBLIC_DID_AGENT_ID=<from studio>");
  console.error("        NEXT_PUBLIC_DID_CLIENT_KEY=<from studio>");
  console.error("  6. npm run dev → http://localhost:3000");
}

main();
