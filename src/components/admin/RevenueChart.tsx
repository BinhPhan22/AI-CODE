"use client";

import { useState } from "react";
import { formatVnd } from "@/lib/utils";

interface Bucket {
  label: string;
  start: string;
  revenue: number;
  orders: number;
}

/**
 * Bar chart đơn giản dùng CSS — không cần dep ngoài (recharts/chart.js).
 * Hiển thị doanh thu mỗi bucket + đơn count.
 */
export default function RevenueChart({ buckets }: { buckets: Bucket[] }) {
  const [hover, setHover] = useState<number | null>(null);

  const maxRevenue = Math.max(...buckets.map((b) => b.revenue), 1);
  const totalRevenue = buckets.reduce((a, b) => a + b.revenue, 0);
  const totalOrders = buckets.reduce((a, b) => a + b.orders, 0);

  if (buckets.length === 0) {
    return <p className="text-sm text-slate-500 py-8 text-center">Chưa có dữ liệu trong khoảng thời gian này.</p>;
  }

  if (totalRevenue === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        <p className="text-sm">Chưa có đơn hàng nào trong khoảng này.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hover info */}
      <div className="h-14 mb-3 text-sm">
        {hover !== null && buckets[hover] ? (
          <div className="bg-slate-900 text-white inline-block px-3 py-2 rounded-lg">
            <div className="font-mono text-xs text-slate-300">{buckets[hover].label}</div>
            <div className="font-bold">{formatVnd(buckets[hover].revenue)}</div>
            <div className="text-xs text-slate-300">{buckets[hover].orders} đơn</div>
          </div>
        ) : (
          <div className="text-slate-500 text-xs">
            Tổng: <strong className="text-slate-900">{formatVnd(totalRevenue)}</strong> · {totalOrders} đơn · Hover từng cột để xem chi tiết
          </div>
        )}
      </div>

      {/* Bars */}
      <div className="relative h-48 flex items-end gap-1 px-1">
        {buckets.map((b, i) => {
          const heightPct = (b.revenue / maxRevenue) * 100;
          return (
            <div
              key={i}
              className="flex-1 flex flex-col items-stretch justify-end relative group"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div
                className={`w-full rounded-t transition-all ${
                  hover === i ? "bg-brand-600" : b.revenue > 0 ? "bg-brand-500" : "bg-slate-100"
                }`}
                style={{ height: `${Math.max(2, heightPct)}%` }}
              />
            </div>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex gap-1 px-1 mt-1 text-[10px] text-slate-500">
        {buckets.map((b, i) => (
          <div key={i} className="flex-1 text-center truncate" title={b.label}>
            {b.label}
          </div>
        ))}
      </div>
    </div>
  );
}
