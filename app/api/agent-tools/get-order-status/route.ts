import { NextResponse } from "next/server";
import {
  ORDERS,
  isWellFormedOrderId,
  synthesizeOrder,
  type MockOrder,
} from "@/lib/agent-tools/mock-orders";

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

  const orderId = (body as { order_id?: unknown }).order_id;
  if (typeof orderId !== "string" || orderId.trim() === "") {
    return NextResponse.json(
      {
        error: "invalid_order_id",
        message: "order_id is required and must be a non-empty string",
      },
      { status: 400 },
    );
  }

  const known = ORDERS[orderId];
  if (known) {
    return NextResponse.json(toResponse(known));
  }

  if (!isWellFormedOrderId(orderId)) {
    return NextResponse.json(
      {
        error: "order_not_found",
        message: `No order matches '${orderId}'. Expected format: RE-NNNNN.`,
      },
      { status: 400 },
    );
  }

  return NextResponse.json(toResponse(synthesizeOrder(orderId)));
}

function toResponse({
  status,
  carrier,
  tracking_number,
  eta,
  items,
}: MockOrder) {
  return { status, carrier, tracking_number, eta, items };
}
