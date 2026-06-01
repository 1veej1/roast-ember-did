// Tool names registered in code MUST exactly match the names in the
// POST /tools payloads — mismatches fail silently.

export const CLIENT_TOOL_NAMES = {
  ADD_TO_CART: "add_to_cart",
  APPLY_FILTER: "apply_filter",
  OPEN_PRODUCT: "open_product",
  VIEW_CART: "view_cart",
  START_CHECKOUT: "start_checkout",
  HIGHLIGHT_ELEMENT: "highlight_element",
} as const;

export type FilterType = "category" | "price_max" | "color";
