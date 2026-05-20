/**
 * Reports engine — aggregate doanh thu từ orders.json.
 *
 * Quy ước:
 *   - "Đơn đã bán": status ∈ { pending_confirmation, confirmed, shipping, delivered }
 *   - "Đơn huỷ" + "chờ thanh toán" KHÔNG tính vào doanh thu (vì có thể chưa thanh toán).
 */

import { listOrders, type OrderRecord, type OrderStatus } from "@/lib/orderStore";
import { listProducts } from "@/lib/productStore";
import { listSuppliers, type Supplier } from "@/lib/supplierStore";

export type Period = "today" | "yesterday" | "week" | "month" | "year" | "all" | "custom";

const SOLD_STATUSES: OrderStatus[] = [
  "pending_confirmation",
  "confirmed",
  "shipping",
  "delivered",
];

export interface DateRange {
  from: Date;
  to: Date;
  label: string;
}

export function resolvePeriod(period: Period, customFrom?: string, customTo?: string): DateRange {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  switch (period) {
    case "today":
      return { from: startOfDay(now), to: endOfDay(now), label: "Hôm nay" };
    case "yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      return { from: startOfDay(y), to: endOfDay(y), label: "Hôm qua" };
    }
    case "week": {
      const w = new Date(now);
      w.setDate(w.getDate() - 6);
      return { from: startOfDay(w), to: endOfDay(now), label: "7 ngày qua" };
    }
    case "month": {
      const m = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: m, to: endOfDay(now), label: `Tháng ${now.getMonth() + 1}/${now.getFullYear()}` };
    }
    case "year": {
      const y = new Date(now.getFullYear(), 0, 1);
      return { from: y, to: endOfDay(now), label: `Năm ${now.getFullYear()}` };
    }
    case "custom": {
      const f = customFrom ? new Date(customFrom) : startOfDay(now);
      const t = customTo ? new Date(customTo) : endOfDay(now);
      return {
        from: startOfDay(f),
        to: endOfDay(t),
        label: `${f.toLocaleDateString("vi-VN")} – ${t.toLocaleDateString("vi-VN")}`,
      };
    }
    case "all":
    default:
      return { from: new Date(0), to: endOfDay(now), label: "Tất cả" };
  }
}

function inRange(order: OrderRecord, range: DateRange): boolean {
  const t = new Date(order.createdAt).getTime();
  return t >= range.from.getTime() && t <= range.to.getTime();
}

function isSold(order: OrderRecord): boolean {
  return SOLD_STATUSES.includes(order.status);
}

export interface ReportSummary {
  range: { from: string; to: string; label: string };
  totalRevenue: number;
  totalOrders: number;
  soldOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  totalItems: number;
  averageOrderValue: number;
  estimatedProfit: number;       // ước tính (dựa trên product.costVnd)
  profitMargin: number;          // %
}

export interface ProductReport {
  slug: string;
  name: string;
  quantity: number;
  revenue: number;
  estimatedProfit: number;
  orderCount: number;
  supplierId?: string;
  supplierName?: string;
}

export interface SupplierReport {
  supplierId: string;
  supplierName: string;
  productCount: number;
  quantity: number;
  revenue: number;
  estimatedProfit: number;
  share: number;          // % trên tổng
}

export interface CategoryReport {
  category: string;
  quantity: number;
  revenue: number;
  share: number;
}

export interface TimeBucket {
  label: string;
  start: string;
  revenue: number;
  orders: number;
}

export interface FullReport {
  summary: ReportSummary;
  trend: TimeBucket[];
  topProducts: ProductReport[];
  bySupplier: SupplierReport[];
  byCategory: CategoryReport[];
  pendingPaymentValue: number;   // chưa thanh toán
}

/**
 * Build full report cho period chỉ định.
 */
export async function buildReport(
  period: Period,
  customFrom?: string,
  customTo?: string,
  topN = 10,
): Promise<FullReport> {
  const range = resolvePeriod(period, customFrom, customTo);
  const [allOrders, allProducts, allSuppliers] = await Promise.all([
    listOrders(),
    listProducts(),
    listSuppliers(),
  ]);

  // Lookup maps
  const productMap = new Map(allProducts.map((p) => [p.slug, p]));
  const supplierMap = new Map(allSuppliers.map((s) => [s.id, s]));

  // Filter theo range
  const orders = allOrders.filter((o) => inRange(o, range));
  const soldOrdersList = orders.filter(isSold);

  // ===== Summary =====
  const totalRevenue = soldOrdersList.reduce((acc, o) => acc + o.totalVnd, 0);
  const totalItems = soldOrdersList.reduce(
    (acc, o) => acc + o.items.reduce((s, it) => s + it.quantity, 0),
    0,
  );
  let estimatedProfit = 0;
  for (const o of soldOrdersList) {
    for (const it of o.items) {
      const p = productMap.get(it.slug);
      if (p?.costVnd) {
        estimatedProfit += (it.priceVnd - p.costVnd) * it.quantity;
      }
    }
  }
  const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
  const pendingOrders = orders.filter((o) => o.status === "pending_payment").length;
  const pendingPaymentValue = orders
    .filter((o) => o.status === "pending_payment")
    .reduce((a, o) => a + o.totalVnd, 0);

  const summary: ReportSummary = {
    range: { from: range.from.toISOString(), to: range.to.toISOString(), label: range.label },
    totalRevenue,
    totalOrders: orders.length,
    soldOrders: soldOrdersList.length,
    cancelledOrders,
    pendingOrders,
    totalItems,
    averageOrderValue: soldOrdersList.length > 0 ? totalRevenue / soldOrdersList.length : 0,
    estimatedProfit,
    profitMargin: totalRevenue > 0 ? (estimatedProfit / totalRevenue) * 100 : 0,
  };

  // ===== By product =====
  const productAgg: Map<string, ProductReport> = new Map();
  for (const o of soldOrdersList) {
    for (const it of o.items) {
      const p = productMap.get(it.slug);
      const existing = productAgg.get(it.slug);
      const lineRevenue = it.priceVnd * it.quantity;
      const lineProfit = p?.costVnd ? (it.priceVnd - p.costVnd) * it.quantity : 0;
      if (existing) {
        existing.quantity += it.quantity;
        existing.revenue += lineRevenue;
        existing.estimatedProfit += lineProfit;
        existing.orderCount += 1;
      } else {
        productAgg.set(it.slug, {
          slug: it.slug,
          name: it.name,
          quantity: it.quantity,
          revenue: lineRevenue,
          estimatedProfit: lineProfit,
          orderCount: 1,
          supplierId: p?.supplierId,
          supplierName: p?.supplierId
            ? supplierMap.get(p.supplierId)?.shortName ?? supplierMap.get(p.supplierId)?.name
            : undefined,
        });
      }
    }
  }
  const topProducts = Array.from(productAgg.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, topN);

  // ===== By supplier =====
  const supplierAgg: Map<string, SupplierReport> = new Map();
  const UNASSIGNED_KEY = "__unassigned__";
  for (const pr of productAgg.values()) {
    const key = pr.supplierId ?? UNASSIGNED_KEY;
    const supplier = pr.supplierId ? supplierMap.get(pr.supplierId) : undefined;
    const supplierName = supplier?.shortName ?? supplier?.name ?? "Chưa gán NCC";
    const existing = supplierAgg.get(key);
    if (existing) {
      existing.quantity += pr.quantity;
      existing.revenue += pr.revenue;
      existing.estimatedProfit += pr.estimatedProfit;
      existing.productCount += 1;
    } else {
      supplierAgg.set(key, {
        supplierId: key,
        supplierName,
        productCount: 1,
        quantity: pr.quantity,
        revenue: pr.revenue,
        estimatedProfit: pr.estimatedProfit,
        share: 0,
      });
    }
  }
  const bySupplier = Array.from(supplierAgg.values())
    .map((s) => ({
      ...s,
      share: totalRevenue > 0 ? (s.revenue / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // ===== By category =====
  const categoryAgg: Map<string, CategoryReport> = new Map();
  for (const o of soldOrdersList) {
    for (const it of o.items) {
      const p = productMap.get(it.slug);
      const cat = p?.category ?? "Khác";
      const existing = categoryAgg.get(cat);
      if (existing) {
        existing.quantity += it.quantity;
        existing.revenue += it.priceVnd * it.quantity;
      } else {
        categoryAgg.set(cat, {
          category: cat,
          quantity: it.quantity,
          revenue: it.priceVnd * it.quantity,
          share: 0,
        });
      }
    }
  }
  const byCategory = Array.from(categoryAgg.values())
    .map((c) => ({ ...c, share: totalRevenue > 0 ? (c.revenue / totalRevenue) * 100 : 0 }))
    .sort((a, b) => b.revenue - a.revenue);

  // ===== Trend buckets =====
  const trend = buildTrendBuckets(soldOrdersList, range, period);

  return {
    summary,
    trend,
    topProducts,
    bySupplier,
    byCategory,
    pendingPaymentValue,
  };
}

/**
 * Tạo bucket time-series cho biểu đồ.
 * - today/yesterday: 24 giờ
 * - week: 7 ngày
 * - month: 30 ngày (hoặc số ngày trong tháng)
 * - year: 12 tháng
 * - custom/all: theo độ dài
 */
function buildTrendBuckets(
  orders: OrderRecord[],
  range: DateRange,
  period: Period,
): TimeBucket[] {
  const days = Math.max(
    1,
    Math.ceil((range.to.getTime() - range.from.getTime()) / (24 * 60 * 60 * 1000)),
  );

  let mode: "hour" | "day" | "month";
  let buckets: { start: Date; end: Date; label: string }[] = [];

  if (period === "today" || period === "yesterday") {
    mode = "hour";
    for (let h = 0; h < 24; h++) {
      const start = new Date(range.from);
      start.setHours(h, 0, 0, 0);
      const end = new Date(start);
      end.setMinutes(59, 59, 999);
      buckets.push({ start, end, label: `${h}h` });
    }
  } else if (period === "year") {
    mode = "month";
    for (let m = 0; m < 12; m++) {
      const start = new Date(range.from.getFullYear(), m, 1);
      const end = new Date(range.from.getFullYear(), m + 1, 0, 23, 59, 59, 999);
      buckets.push({ start, end, label: `T${m + 1}` });
    }
  } else if (days <= 31) {
    mode = "day";
    for (let i = 0; i < days; i++) {
      const start = new Date(range.from);
      start.setDate(start.getDate() + i);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setHours(23, 59, 59, 999);
      buckets.push({
        start,
        end,
        label: `${start.getDate()}/${start.getMonth() + 1}`,
      });
    }
  } else {
    mode = "month";
    const start = new Date(range.from.getFullYear(), range.from.getMonth(), 1);
    while (start <= range.to) {
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59, 59, 999);
      buckets.push({
        start: new Date(start),
        end,
        label: `T${start.getMonth() + 1}/${String(start.getFullYear()).slice(-2)}`,
      });
      start.setMonth(start.getMonth() + 1);
    }
  }

  return buckets.map((b) => {
    const filtered = orders.filter((o) => {
      const t = new Date(o.createdAt).getTime();
      return t >= b.start.getTime() && t <= b.end.getTime();
    });
    return {
      label: b.label,
      start: b.start.toISOString(),
      revenue: filtered.reduce((a, o) => a + o.totalVnd, 0),
      orders: filtered.length,
    };
  });
}
