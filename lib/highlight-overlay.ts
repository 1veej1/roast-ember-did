// Pulsing ring overlay used by the `highlight_element` client tool.
// Pure DOM — must work outside React, since handlers run in module scope.

const HIGHLIGHT_DURATION_MS = 3000;
const LABEL_OFFSET_PX = 28;

export type HighlightResult = { ok: boolean; reason?: string };

export function highlightElement(
  selector: string,
  label?: string,
): HighlightResult {
  if (typeof document === "undefined") {
    return { ok: false, reason: "no_document" };
  }

  let target: Element | null;
  try {
    target = document.querySelector(selector);
  } catch {
    return { ok: false, reason: "invalid_selector" };
  }
  if (!target) return { ok: false, reason: "not_found" };

  const ring = document.createElement("div");
  ring.className =
    "ring-4 ring-amber-400 animate-pulse rounded-md pointer-events-none";
  ring.style.position = "fixed";
  ring.style.zIndex = "2147483646";
  document.body.appendChild(ring);

  let labelEl: HTMLDivElement | null = null;
  if (label) {
    labelEl = document.createElement("div");
    labelEl.className =
      "rounded-md bg-amber-400 text-amber-950 text-xs font-medium px-2 py-1 shadow pointer-events-none";
    labelEl.style.position = "fixed";
    labelEl.style.zIndex = "2147483647";
    labelEl.textContent = label;
    document.body.appendChild(labelEl);
  }

  const reposition = () => {
    const rect = target!.getBoundingClientRect();
    ring.style.top = `${rect.top}px`;
    ring.style.left = `${rect.left}px`;
    ring.style.width = `${rect.width}px`;
    ring.style.height = `${rect.height}px`;
    if (labelEl) {
      labelEl.style.top = `${Math.max(0, rect.top - LABEL_OFFSET_PX)}px`;
      labelEl.style.left = `${rect.left}px`;
    }
  };
  reposition();

  // capture: true so we catch scrolls inside any scrollable ancestor.
  window.addEventListener("scroll", reposition, true);
  window.addEventListener("resize", reposition);

  window.setTimeout(() => {
    window.removeEventListener("scroll", reposition, true);
    window.removeEventListener("resize", reposition);
    ring.remove();
    labelEl?.remove();
  }, HIGHLIGHT_DURATION_MS);

  return { ok: true };
}
