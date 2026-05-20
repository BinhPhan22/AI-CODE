import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrder } from "@/lib/orderStore";
import { createQr } from "@/lib/payment";
import { getCurrentCustomer } from "@/lib/customerAuth";

export const runtime = "nodejs";

const ItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
  priceVnd: z.number().int().nonnegative(),
});

const Schema = z.object({
  customer: z.object({
    name: z.string().min(2),
    phone: z.string().min(8).max(20),
    email: z.string().email().optional().or(z.literal("")),
    address: z.string().min(3),
    ward: z.string().optional().or(z.literal("")),
    district: z.string().min(2),
    city: z.string().min(2),
    note: z.string().optional().or(z.literal("")),
  }),
  items: z.array(ItemSchema).min(1),
  paymentMethod: z.enum(["cod", "bank_qr"]),
});

/**
 * POST /api/orders
 * Tạo đơn hàng mới. Nếu paymentMethod = bank_qr, sinh QR code qua pay2s.vn (hoặc VietQR fallback).
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin không hợp lệ", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { customer, items, paymentMethod } = parsed.data;

  // Tính tổng
  const subtotal = items.reduce((acc, i) => acc + i.priceVnd * i.quantity, 0);
  const shipping = subtotal >= 500_000 ? 0 : 30_000;
  const total = subtotal + shipping;

  // Liên kết với customer nếu đã đăng nhập
  const currentCustomer = await getCurrentCustomer();

  // Tạo đơn
  let order = await createOrder({
    customerId: currentCustomer?.id,
    customer: {
      ...customer,
      email: customer.email || currentCustomer?.email || undefined,
      ward: customer.ward || undefined,
      note: customer.note || undefined,
    },
    items,
    subtotalVnd: subtotal,
    shippingVnd: shipping,
    totalVnd: total,
    paymentMethod,
  });

  // Nếu thanh toán QR — sinh mã
  if (paymentMethod === "bank_qr") {
    const qr = await createQr({ amountVnd: total, orderNumber: order.orderNumber });
    const updated = await import("@/lib/orderStore").then((m) =>
      m.updateOrder(order.orderNumber, {
        paymentRef: qr.paymentRef,
        paymentProvider: qr.provider,
        qrImageUrl: qr.qrImageUrl,
        transferContent: qr.transferContent,
      }),
    );
    if (updated) order = updated;
  }

  return NextResponse.json({ ok: true, order });
}
