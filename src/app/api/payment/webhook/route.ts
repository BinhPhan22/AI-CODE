import { NextRequest, NextResponse } from "next/server";
import { updateOrder, listOrders } from "@/lib/orderStore";
import { verifyPay2sSignature } from "@/lib/payment";

export const runtime = "nodejs";

/**
 * POST /api/payment/webhook
 * Nhận callback từ pay2s.vn khi user thanh toán thành công.
 *
 * Format payload (theo doc pay2s — vd):
 * {
 *   "paymentRef": "PAY_xyz",
 *   "orderNumber": "VH-20260512-AB12",
 *   "status": "paid",
 *   "amount": 480000,
 *   "paidAt": "2026-05-12T09:30:00Z"
 * }
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-pay2s-signature");

  if (!verifyPay2sSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: {
    paymentRef?: string;
    orderNumber?: string;
    status?: string;
    amount?: number;
  };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (payload.status !== "paid" && payload.status !== "success") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  // Tìm order — ưu tiên theo orderNumber, fallback paymentRef
  let orderNumber = payload.orderNumber;
  if (!orderNumber && payload.paymentRef) {
    const all = await listOrders();
    const found = all.find((o) => o.paymentRef === payload.paymentRef);
    orderNumber = found?.orderNumber;
  }
  if (!orderNumber) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  await updateOrder(orderNumber, { status: "pending_confirmation" });
  return NextResponse.json({ ok: true });
}
