import { NextRequest, NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orderStore";
import { checkPaymentStatus } from "@/lib/payment";

export const runtime = "nodejs";

/**
 * GET /api/orders/[orderNumber]
 * Trả về thông tin đơn hàng. Nếu đang pending_payment + có paymentRef pay2s,
 * tự động poll status và update.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { orderNumber: string } },
) {
  const order = await getOrder(params.orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
  }

  // Nếu đang chờ thanh toán, check status từ pay2s
  if (
    order.status === "pending_payment" &&
    order.paymentRef &&
    order.paymentProvider === "pay2s"
  ) {
    const remoteStatus = await checkPaymentStatus(order.paymentRef);
    if (remoteStatus === "paid") {
      const updated = await updateOrder(order.orderNumber, {
        status: "pending_confirmation",
      });
      return NextResponse.json({ order: updated });
    }
  }

  return NextResponse.json({ order });
}
