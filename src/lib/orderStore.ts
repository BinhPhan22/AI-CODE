/**
 * Order storage — file-based (JSON) cho giai đoạn chưa có database.
 * Khi Prisma + DB sẵn sàng: thay toàn bộ bằng `prisma.order.*`.
 */

import { promises as fs } from "fs";
import path from "path";

export type PaymentMethod = "cod" | "bank_qr";
export type OrderStatus =
  | "pending_payment"
  | "pending_confirmation"
  | "confirmed"
  | "shipping"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  slug: string;
  name: string;
  quantity: number;
  priceVnd: number;
}

export interface OrderRecord {
  orderNumber: string;
  /** ID của khách hàng nếu đã login. Null nếu khách vãng lai. */
  customerId?: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    ward?: string;
    district: string;
    city: string;
    note?: string;
  };
  items: OrderItem[];
  subtotalVnd: number;
  shippingVnd: number;
  totalVnd: number;
  paymentMethod: PaymentMethod;
  paymentRef?: string | null;
  paymentProvider?: "pay2s" | "vietqr_fallback";
  qrImageUrl?: string;
  transferContent?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

const ORDERS_FILE = path.join(process.cwd(), "data", "orders.json");

async function readAll(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    return JSON.parse(raw) as OrderRecord[];
  } catch {
    return [];
  }
}

async function writeAll(orders: OrderRecord[]) {
  await fs.mkdir(path.dirname(ORDERS_FILE), { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}

export async function createOrder(
  data: Omit<OrderRecord, "orderNumber" | "createdAt" | "updatedAt" | "status">,
): Promise<OrderRecord> {
  const now = new Date();
  const orderNumber = generateOrderNumber(now);
  const status: OrderStatus =
    data.paymentMethod === "cod" ? "pending_confirmation" : "pending_payment";
  const record: OrderRecord = {
    ...data,
    orderNumber,
    status,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  const list = await readAll();
  list.unshift(record);
  await writeAll(list);
  return record;
}

export async function getOrder(orderNumber: string): Promise<OrderRecord | null> {
  const list = await readAll();
  return list.find((o) => o.orderNumber === orderNumber) ?? null;
}

export async function updateOrder(
  orderNumber: string,
  patch: Partial<OrderRecord>,
): Promise<OrderRecord | null> {
  const list = await readAll();
  const idx = list.findIndex((o) => o.orderNumber === orderNumber);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(list);
  return list[idx];
}

export async function listOrders(): Promise<OrderRecord[]> {
  return await readAll();
}

/** Lấy đơn hàng của 1 customer cụ thể, mới nhất trước. */
export async function listOrdersByCustomer(customerId: string): Promise<OrderRecord[]> {
  const all = await readAll();
  return all
    .filter((o) => o.customerId === customerId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function generateOrderNumber(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VH-${y}${m}${d}-${rand}`;
}
