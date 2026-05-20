import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getOrder, updateOrder } from "@/lib/orderStore";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { orderNumber: string } },
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: { status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const existing = await getOrder(params.orderNumber);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const VALID = [
    "pending_payment",
    "pending_confirmation",
    "confirmed",
    "shipping",
    "delivered",
    "cancelled",
  ];
  if (body.status && !VALID.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const updated = await updateOrder(params.orderNumber, body as any);
  return NextResponse.json({ ok: true, order: updated });
}
