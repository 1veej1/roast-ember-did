# Roast & Ember — D-ID Agent Demo

## 1. What this is

**Roast & Ember** is a polished specialty-coffee storefront where a [D-ID](https://www.d-id.com/) agent — **Remy**, a barista concierge embedded as a Fabio widget bottom-right — drives the experience. The agent doesn't just talk: it filters the shelf, opens product detail pages, adds beans to the bag, navigates to checkout, recommends roasts by taste, and looks up order status. It's a working showcase of D-ID's **agent-tools** API: client-side handlers for live UI manipulation, server-side endpoints for backend logic.

The store itself is intentionally fake — hardcoded JSON catalog, in-memory bag, no real payments. The wow comes from the agent. This repo is built to fork-and-extend at hackathons: clone it, point it at your own D-ID account, swap in your own tools, and ship something convincing in an afternoon.

## 2. Demo flow (the 90-second wow loop)

1. Land on storefront. Open the agent widget bottom-right.
2. **"I want something bright and fruity under $20."** → agent calls `search_products` (server), names picks from the returned handles.
3. **"Show me beans only."** → agent calls `apply_filter` (client). Shelf re-renders live.
4. **"Open the Ethiopian."** → `open_product`, using a handle from the search result. PDP loads.
5. **"Add two bags."** → `add_to_cart`. Bag counter goes 0 → 2.
6. **"What's in my bag?"** → `view_cart` (client). Bag drawer slides open in place.
7. **"Take me to checkout."** → `start_checkout`. Checkout page opens.
8. **"Where's my last order?"** → `get_order_status` (server). Agent reads back the `RE-NNNNN` timeline.
9. *Optional flourish:* **"Where's the return policy?"** → `highlight_element('a[href="/returns"]')`. Pulsing ring on the footer link.

## 3. Architecture

- **Next.js 16 App Router** storefront — pages under `app/`, components under `components/`, in-memory cart with `localStorage` persistence.
- **Hardcoded JSON catalog** (`lib/catalog.ts`) — no Shopify, no real commerce backend, no payments.
- **D-ID agent** embedded as a Fabio widget — `components/agent-embed.tsx` loads the embed script from `agent.d-id.com`, registers client-tool handlers once `window.DID_AGENTS_API` is ready.
- **Agent tools** — the bridge between the agent's reasoning and the storefront. See section 4.

## 4. What are agent tools?

Tools let the agent **take actions**, not just talk. The LLM driving the agent decides which tool to call and with what arguments; the runtime executes the call and feeds the result back into the conversation as context for the next turn.

There are two flavors:

- **Client tools** — handlers that run in the browser. The agent emits a tool-call decision; the D-ID SDK dispatches it to a handler registered via `window.DID_AGENTS_API.functions.registerClientTool(name, handler)`. Use for UI actions: navigation, cart mutation, DOM highlights. The user *sees* the action happen.
- **Server tools** — D-ID's backend POSTs a public HTTP endpoint you control. The endpoint returns JSON, which D-ID feeds back into the conversation. Use for data fetches, business logic, anything that shouldn't run in the browser.

## 5. Tools in this demo

| Name                | Type   | What it does                                       | Where |
| ------------------- | ------ | -------------------------------------------------- | ----- |
| `add_to_cart`         | client | Add a product to the cart                          | `lib/agent-tools/register-client-tools.ts` |
| `apply_filter`        | client | Filter the shelf (category / price / roast)        | `lib/agent-tools/register-client-tools.ts` |
| `open_product`        | client | Navigate to a PDP                                  | `lib/agent-tools/register-client-tools.ts` |
| `view_cart`           | client | Open the cart drawer in place                      | `lib/agent-tools/register-client-tools.ts` |
| `start_checkout`      | client | Send the customer to checkout                      | `lib/agent-tools/register-client-tools.ts` |
| `highlight_element`   | client | Pulsing ring overlay on a CSS selector             | `lib/agent-tools/register-client-tools.ts` |
| `search_products`     | server | Catalog lookup / search by free-text query — returns product handles | `app/api/agent-tools/search-products/route.ts` |
| `get_order_status`    | server | Mock shipping timeline by order ID                 | `app/api/agent-tools/get-order-status/route.ts` |

> The agent **does not have a catalog list in its prompt**. Every product handle it uses comes from a `search_products` result — that's the demo's whole point. Resolving "the bright Ethiopian" → `ethiopia-yirgacheffe` is a visible tool call, not prompt magic.

## 6. Setup

Shared prep:

```bash
git clone <this-repo> && cd agents-ui-ecom-demo
npm install
cp .env.example .env.local
```

Then pick one path depending on which voice/LLM you want driving the agent.

### Option A — D-ID native

Reasoning, voice, and avatar all come from D-ID.

1. Get a D-ID API key from [D-ID Studio](https://studio.d-id.com/) and put it in `.env.local` as `D_ID_API_KEY`.
2. Bootstrap the agent:
   ```bash
   npm run bootstrap:agent
   ```
   The script prints `NEXT_PUBLIC_DID_AGENT_ID` and a placeholder `NEXT_PUBLIC_DID_CLIENT_KEY` — copy them into `.env.local`.
3. `npm run dev` → http://localhost:3000.

### Option B — D-ID + ElevenLabs

Avatar and lip-sync come from D-ID; LLM reasoning and voice come from ElevenLabs. D-ID's backend proxies the conversation to ElevenLabs server-side using an encrypted copy of your 11labs key — the storefront never sees it. Tool calls emitted by the 11labs agent are forwarded through the D-ID embed and dispatched by `lib/agent-tools/register-client-tools.ts` unchanged, so no storefront code changes between Option A and Option B.

1. Get an ElevenLabs API key from the [ElevenLabs dashboard](https://elevenlabs.io/) and put it in `.env.local` as `ELEVENLABS_API_KEY`.
2. Bootstrap the 11labs agent and its 8 tools:
   ```bash
   npm run bootstrap:elevenlabs
   ```
   The script creates each tool via `POST /v1/convai/tools`, creates the agent referencing those tool IDs, then prints the agent_id and the next-step instructions.
3. Open [D-ID Studio](https://studio.d-id.com/) → in the left side panel, click **Apps** → choose the **ElevenLabs agent integration** → paste the printed `agent_id` and your `ELEVENLABS_API_KEY`. D-ID encrypts the key server-side; it never reaches the browser.
4. Copy the D-ID `agent_id` and `client_key` that Studio gives you into `.env.local` as `NEXT_PUBLIC_DID_AGENT_ID` and `NEXT_PUBLIC_DID_CLIENT_KEY`.
5. `npm run dev` → http://localhost:3000.

## 7. Environment variables

| Variable                       | Default                            | Purpose |
| ------------------------------ | ---------------------------------- | ------- |
| `NEXT_PUBLIC_DID_CLIENT_KEY`   | *(unset)*                          | Public client key for the embed widget. Browser-exposed. |
| `NEXT_PUBLIC_DID_AGENT_ID`     | *(unset)*                          | Agent ID printed by the bootstrap script. Browser-exposed. |
| `NEXT_PUBLIC_DID_EMBED_SRC`    | `https://agent.d-id.com/v2/index.js` | Embed script URL for the Fabio widget. |
| `D_ID_API_KEY`                 | *(unset, required for `bootstrap:agent`)* | D-ID API key, used by the bootstrap script (`Authorization: Basic <key>`). **Never** exposed to the browser. |
| `D_ID_API_BASE`                | `https://api.d-id.com`             | D-ID REST API base used by the bootstrap script. |
| `ELEVENLABS_API_KEY`           | *(unset, required for `bootstrap:elevenlabs`)* | ElevenLabs API key, sent as `xi-api-key`. Used only by the bootstrap script — at runtime, the encrypted copy held by D-ID Studio is what gets used. **Never** exposed to the browser. |
| `ELEVENLABS_API_BASE`          | `https://api.elevenlabs.io`        | ElevenLabs REST API base used by the bootstrap script. |
| `ELEVENLABS_VOICE_ID`          | `cjVigY5qzO86Huf0OWal`             | Voice ID used by the 11labs agent's TTS. |
| `ELEVENLABS_LLM`               | `gpt-4.1`                          | LLM the 11labs agent uses (any value the 11labs API currently accepts). |
| `DEMO_BASE_URL`                | `http://localhost:3000`            | Public URL of this deployment. Both bootstrap scripts template each server-tool URL from this value. |

## 8. Customize / fork for a hackathon

- **Edit the catalog:** `lib/catalog.ts`.
- **Add a client tool:**
  1. Append a `CLIENT_TOOL_NAMES` entry in `lib/agent-tools/tools.ts`.
  2. Add a handler in `lib/agent-tools/register-client-tools.ts`.
  3. Register the tool with whichever platform you bootstrap: extend `scripts/bootstrap-agent.ts` (D-ID) and/or `scripts/bootstrap-elevenlabs.ts` (ElevenLabs) and re-run. You can also add it via D-ID Studio.
- **Add a server tool:**
  1. Create a route under `app/api/agent-tools/<tool-slug>/route.ts`.
  2. Add the tool payload to `scripts/bootstrap-agent.ts` (D-ID — `config.url`) and/or `scripts/bootstrap-elevenlabs.ts` (ElevenLabs — `api_schema.url`), pointing at `${DEMO_BASE_URL}/api/agent-tools/<tool-slug>`.
- **Tweak the agent persona:** edit `scripts/agent-instructions.md` — it's shared by both bootstrap scripts. Re-run whichever bootstrap matches your platform.

## 9. Deploy

Deploy to [Vercel](https://vercel.com/) (or anywhere serving Next 16). Set the `NEXT_PUBLIC_*` env vars in the deploy environment. Update `DEMO_BASE_URL` to the deployed domain and re-run whichever bootstrap you used (`npm run bootstrap:agent` or `npm run bootstrap:elevenlabs`) so the server-tool URLs in the agent payload point at the deployed routes.

## 10. License

MIT.
