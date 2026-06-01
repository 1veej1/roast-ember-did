"use client";

import Script from "next/script";
import { registerClientTools } from "@/lib/agent-tools/register-client-tools";

const DEFAULT_EMBED_SRC = "https://agent.d-id.com/v2/index.js";
const POLL_INTERVAL_MS = 100;
const POLL_TIMEOUT_MS = 5000;

export function AgentEmbed() {
  const clientKey = process.env.NEXT_PUBLIC_DID_CLIENT_KEY;
  const agentId = process.env.NEXT_PUBLIC_DID_AGENT_ID;
  if (!clientKey || !agentId) return null;

  // `||` not `??` so an empty NEXT_PUBLIC_DID_EMBED_SRC falls back to the default.
  const src = process.env.NEXT_PUBLIC_DID_EMBED_SRC || DEFAULT_EMBED_SRC;

  const handleLoad = async () => {
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      if (window.DID_AGENTS_API?.functions?.registerClientTool) {
        registerClientTools();
        return;
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    }
    console.warn(
      "[AgentEmbed] window.DID_AGENTS_API not available after 5s; client tools not registered.",
    );
  };

  return (
    <Script
      src={src}
      strategy="afterInteractive"
      type="module"
      data-name="did-agent"
      data-mode="fabio"
      data-position="right"
      data-orientation="horizontal"
      data-client-key={clientKey}
      data-agent-id={agentId}
      onLoad={handleLoad}
      onError={(e) => console.error("[AgentEmbed] script failed to load", e)}
    />
  );
}
