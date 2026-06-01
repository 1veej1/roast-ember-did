import { getProduct } from "@/lib/catalog";
import { getCartBridge, getCartSheetBridge } from "@/lib/cart-bridge";
import { getRouterBridge } from "@/lib/router-bridge";
import { highlightElement } from "@/lib/highlight-overlay";
import { CLIENT_TOOL_NAMES, type FilterType } from "./tools";

type ClientToolHandler = (args: unknown) => string;

type DidAgentsApi = {
  functions?: {
    registerClientTool?: (name: string, handler: ClientToolHandler) => void;
  };
};

declare global {
  interface Window {
    DID_AGENTS_API?: DidAgentsApi;
  }
}

const ok = (extra: Record<string, unknown> = {}): string =>
  JSON.stringify({ success: true, ...extra });

const fail = (error: string, extra: Record<string, unknown> = {}): string =>
  JSON.stringify({ success: false, error, ...extra });

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

const FILTER_TYPES: readonly FilterType[] = ["category", "price_max", "color"];

function handleAddToCart(raw: unknown): string {
  if (!isObject(raw)) return fail("invalid_args", { reason: "args_not_object" });
  const handle = raw.product_handle;
  const quantity = raw.quantity;

  if (typeof handle !== "string" || handle.length === 0) {
    return fail("invalid_args", { reason: "product_handle_required" });
  }
  let qty = 1;
  if (quantity !== undefined) {
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) {
      return fail("invalid_args", { reason: "quantity_must_be_positive_integer" });
    }
    qty = quantity;
  }

  if (!getProduct(handle)) return fail("unknown_product", { product_handle: handle });

  const bridge = getCartBridge();
  if (!bridge) return fail("cart_unavailable");

  bridge.add(handle, qty);
  return ok({ product_handle: handle, quantity: qty, cart_count: bridge.getCount() });
}

function handleApplyFilter(raw: unknown): string {
  if (!isObject(raw)) return fail("invalid_args", { reason: "args_not_object" });
  const filterType = raw.filter_type;
  const value = raw.value;

  if (typeof filterType !== "string" || !FILTER_TYPES.includes(filterType as FilterType)) {
    return fail("invalid_args", { reason: "unknown_filter_type" });
  }
  if (typeof value !== "string" || value.length === 0) {
    return fail("invalid_args", { reason: "value_required" });
  }
  if (filterType === "price_max") {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) {
      return fail("invalid_args", { reason: "price_max_must_be_positive_number" });
    }
  }

  const router = getRouterBridge();
  if (!router) return fail("router_unavailable");

  const params = new URLSearchParams();
  params.set(filterType, value);
  const href = `/search?${params.toString()}`;
  router.push(href);

  return ok({ url: href, filter_type: filterType, value });
}

function handleOpenProduct(raw: unknown): string {
  if (!isObject(raw)) return fail("invalid_args", { reason: "args_not_object" });
  const handle = raw.product_handle;
  if (typeof handle !== "string" || handle.length === 0) {
    return fail("invalid_args", { reason: "product_handle_required" });
  }

  if (!getProduct(handle)) return fail("unknown_product", { product_handle: handle });

  const router = getRouterBridge();
  if (!router) return fail("router_unavailable");

  const href = `/product/${handle}`;
  router.push(href);
  return ok({ url: href, product_handle: handle });
}

function handleViewCart(raw: unknown): string {
  if (raw !== undefined && !isObject(raw)) {
    return fail("invalid_args", { reason: "args_not_object" });
  }
  const sheet = getCartSheetBridge();
  if (!sheet) return fail("cart_sheet_unavailable");
  const cart = getCartBridge();
  sheet.open();
  return ok({
    cart_count: cart?.getCount() ?? 0,
    items:
      cart?.getItems().map((i) => ({
        product_handle: i.handle,
        quantity: i.quantity,
      })) ?? [],
  });
}

function handleStartCheckout(raw: unknown): string {
  if (raw !== undefined && !isObject(raw)) {
    return fail("invalid_args", { reason: "args_not_object" });
  }
  const cart = getCartBridge();
  if (!cart) return fail("cart_unavailable");
  if (cart.getCount() === 0) return fail("empty_cart");

  const router = getRouterBridge();
  if (!router) return fail("router_unavailable");

  router.push("/checkout");
  return ok({ url: "/checkout", cart_count: cart.getCount() });
}

function handleHighlightElement(raw: unknown): string {
  if (!isObject(raw)) return fail("invalid_args", { reason: "args_not_object" });
  const selector = raw.selector;
  const label = raw.label;
  if (typeof selector !== "string" || selector.length === 0) {
    return fail("invalid_args", { reason: "selector_required" });
  }
  if (label !== undefined && typeof label !== "string") {
    return fail("invalid_args", { reason: "label_must_be_string" });
  }

  const result = highlightElement(selector, label);
  if (!result.ok) {
    return fail(result.reason ?? "highlight_failed", { selector });
  }
  return ok({ selector, ...(label ? { label } : {}) });
}

const HANDLERS: Record<string, ClientToolHandler> = {
  [CLIENT_TOOL_NAMES.ADD_TO_CART]: handleAddToCart,
  [CLIENT_TOOL_NAMES.APPLY_FILTER]: handleApplyFilter,
  [CLIENT_TOOL_NAMES.OPEN_PRODUCT]: handleOpenProduct,
  [CLIENT_TOOL_NAMES.VIEW_CART]: handleViewCart,
  [CLIENT_TOOL_NAMES.START_CHECKOUT]: handleStartCheckout,
  [CLIENT_TOOL_NAMES.HIGHLIGHT_ELEMENT]: handleHighlightElement,
};

export function registerClientTools(): void {
  if (typeof window === "undefined") return;
  const register = window.DID_AGENTS_API?.functions?.registerClientTool;
  if (!register) return;
  for (const [name, handler] of Object.entries(HANDLERS)) {
    register(name, handler);
  }
}
