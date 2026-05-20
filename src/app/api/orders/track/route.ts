import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/orderStore";

export const runtime = "nodejs";

/**
 * POST /api/orders/track
 * Body: { orderNumber, phone }
 * Trả thông tin tóm tắt nếu mã đơn + số điện thoại khớp.
 *
 * Lưu ý: không trả tên đầy đủ, địa chỉ chi tiết để bảo vệ PII —
 * chỉ trả status, total, city, ngày tạo.
 */
export async function POST(req: NextRequest) {
  let body: { orderNumber?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.orderNumber || !body.phone) {
    return NextResponse.json(
      { error: "Vui lòng nhập mã đơn và số điện thoại" },
      { status: 400 },
    );
  }

  const order = await getOrder(body.orderNumber.trim().toUpperCase());
  if (!order) {
    return NextResponse.json(
      { error: "Không tìm thấy đơn hàng với mã này" },
      { status: 404 },
    );
  }

  // Khớp số điện thoại (loại bỏ khoảng trắng và dấu nối)
  const norm = (s: string) => s.replace(/[\s.-]/g, "").replace(/^\+84/, "0");
  if (norm(order.customer.phone) !== norm(body.phone)) {
    return NextResponse.json(
      { error: "Số điện thoại không khớp với mã đơn" },
      { status: 403 },
    );
  }

  // Trả thông tin tóm tắt (không lộ địa chỉ chi tiết)
  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      totalVnd: order.totalVnd,
      itemCount: order.items.reduce((acc, i) => acc + i.quantity, 0),
      city: order.customer.city,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    },
  });
}
