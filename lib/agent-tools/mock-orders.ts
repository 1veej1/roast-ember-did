import { PRODUCTS } from "@/lib/catalog";

export type MockOrder = {
  order_id: string;
  status: "processing" | "shipped" | "out_for_delivery" | "delivered";
  carrier: "DHL" | "UPS" | "USPS";
  tracking_number: string;
  eta: string;
  items: Array<{ handle: string; quantity: number }>;
};

export const ORDERS: Record<string, MockOrder> = {
  "RE-12345": {
    order_id: "RE-12345",
    status: "shipped",
    carrier: "UPS",
    tracking_number: "1Z999AA10123456784",
    eta: "2026-05-02",
    items: [
      { handle: "ethiopia-yirgacheffe", quantity: 1 },
      { handle: "paper-filters", quantity: 1 },
    ],
  },
  "RE-67890": {
    order_id: "RE-67890",
    status: "out_for_delivery",
    carrier: "DHL",
    tracking_number: "JD014600005820238573",
    eta: "2026-04-29",
    items: [{ handle: "burr-grinder", quantity: 1 }],
  },
  "RE-54321": {
    order_id: "RE-54321",
    status: "delivered",
    carrier: "USPS",
    tracking_number: "9400111202555842761049",
    eta: "2026-04-26",
    items: [
      { handle: "ember-espresso-blend", quantity: 2 },
      { handle: "stoneware-mug", quantity: 1 },
    ],
  },
  "RE-99999": {
    order_id: "RE-99999",
    status: "processing",
    carrier: "UPS",
    tracking_number: "1Z999AA10987654321",
    eta: "2026-05-04",
    items: [
      { handle: "subscription-explorer", quantity: 1 },
      { handle: "morning-house-blend", quantity: 2 },
    ],
  },
};

const ORDER_ID_PATTERN = /^RE-\d{4,}$/;

export function isWellFormedOrderId(id: string): boolean {
  return ORDER_ID_PATTERN.test(id);
}

export function synthesizeOrder(orderId: string): MockOrder {
  const seed = hashString(orderId);
  const statuses: MockOrder["status"][] = [
    "processing",
    "shipped",
    "out_for_delivery",
    "delivered",
  ];
  const carriers: MockOrder["carrier"][] = ["DHL", "UPS", "USPS"];

  const status = statuses[seed % statuses.length];
  const carrier = carriers[Math.floor(seed / 7) % carriers.length];

  const today = new Date();
  const offsetDays =
    status === "delivered"
      ? -((seed % 14) + 1)
      : status === "out_for_delivery"
        ? 0
        : status === "shipped"
          ? (seed % 5) + 1
          : (seed % 7) + 3;
  const etaDate = new Date(today);
  etaDate.setUTCDate(today.getUTCDate() + offsetDays);
  const eta = etaDate.toISOString().slice(0, 10);

  const itemCount = (seed % 3) + 1;
  const items: MockOrder["items"] = [];
  const used = new Set<number>();
  for (let i = 0; i < itemCount; i++) {
    const idx = (seed + i * 7) % PRODUCTS.length;
    if (used.has(idx)) continue;
    used.add(idx);
    items.push({
      handle: PRODUCTS[idx].handle,
      quantity: ((seed + i) % 2) + 1,
    });
  }

  return {
    order_id: orderId,
    status,
    carrier,
    tracking_number: formatTrackingNumber(carrier, seed),
    eta,
    items,
  };
}

function hashString(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function formatTrackingNumber(
  carrier: MockOrder["carrier"],
  seed: number,
): string {
  const tail = String(seed).padStart(10, "0").slice(0, 10);
  switch (carrier) {
    case "UPS":
      return `1Z999AA1${tail}`;
    case "DHL":
      return `JD0146${tail}${tail.slice(0, 4)}`;
    case "USPS":
      return `9400111202${tail}${tail.slice(0, 2)}`;
  }
}
