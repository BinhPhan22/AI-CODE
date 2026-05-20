"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  Banknote,
  QrCode,
} from "lucide-react";
import { formatVnd } from "@/lib/utils";

interface PublicOrderInfo {
  orderNumber: string;
  status: string;
  paymentMethod: "cod" | "bank_qr";
  totalVnd: number;
  itemCount: number;
  city: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS: Record<string, { label: string; icon: any; color: string }> = {
  pending_payment: { label: "Chờ thanh toán", icon: Clock, color: "text-amber-600 bg-amber-50" },
  pending_confirmation: { label: "Chờ xác nhận", icon: Clock, color: "text-sky-600 bg-sky-50" },
  confirmed: { label: "Đã xác nhận, chuẩn bị hàng", icon: CheckCircle2, color: "text-blue-600 bg-blue-50" },
  shipping: { label: "Đang giao hàng", icon: Truck, color: "text-purple-600 bg-purple-50" },
  delivered: { label: "Đã giao thành công", icon: Package, color: "text-emerald-600 bg-emerald-50" },
  cancelled: { label: "Đã huỷ", icon: XCircle, color: "text-rose-600 bg-rose-50" },
};

export default function OrderTrackForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<PublicOrderInfo | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: String(fd.get("orderNumber") ?? "").trim().toUpperCase(),
          phone: String(fd.get("phone") ?? "").trim(),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Không tra cứu được");
      setOrder(j.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="card space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Mã đơn hàng</span>
          <input
            name="orderNumber"
            required
            placeholder="VD: VH-20260512-AB12"
            className="input mt-1 font-mono uppercase"
            autoComplete="off"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Số điện thoại đặt hàng</span>
          <input
            name="phone"
            type="tel"
            required
            placeholder="VD: 0901234567"
            className="input mt-1"
            autoComplete="tel"
          />
        </label>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 flex gap-2 text-sm text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Đang tra cứu...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" /> Tra cứu đơn hàng
            </>
          )}
        </button>
      </form>

      {order && (
        <div className="card mt-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="text-xs text-slate-500">Mã đơn</div>
              <div className="font-mono font-bold text-brand-500 text-lg">{order.orderNumber}</div>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <StatusTimeline current={order.status} />

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <Info label="Ngày đặt" value={new Date(order.createdAt).toLocaleString("vi-VN")} />
            <Info label="Cập nhật" value={new Date(order.updatedAt).toLocaleString("vi-VN")} />
            <Info label="Số sản phẩm" value={`${order.itemCount} sản phẩm`} />
            <Info label="Giao đến" value={order.city} />
            <Info
              label="Thanh toán"
              value={order.paymentMethod === "cod" ? "COD (khi nhận hàng)" : "Chuyển khoản QR"}
              icon={order.paymentMethod === "cod" ? Banknote : QrCode}
            />
            <Info label="Tổng tiền" value={formatVnd(order.totalVnd)} highlight />
          </div>

          {order.status === "pending_payment" && (
            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
              Đơn của bạn đang chờ thanh toán. Mở trang xác nhận đặt hàng để xem QR và thông tin chuyển khoản.
              <Link
                href={`/cart/confirm/${order.orderNumber}`}
                className="block mt-2 font-medium underline"
              >
                → Trang xác nhận &amp; QR thanh toán
              </Link>
            </div>
          )}

          <div className="mt-5 flex gap-2 flex-wrap">
            <Link href="/products" className="btn-secondary">
              Tiếp tục mua sắm
            </Link>
            <Link href="/contact" className="btn-ghost">
              Liên hệ hỗ trợ
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

function Info({
  label,
  value,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: string;
  icon?: any;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`flex items-center gap-1.5 ${highlight ? "font-bold text-brand-500 text-lg" : "font-medium text-slate-900"}`}>
        {Icon && <Icon className="w-4 h-4" />}
        {value}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status];
  if (!s) return null;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${s.color}`}>
      <Icon className="w-4 h-4" />
      {s.label}
    </span>
  );
}

function StatusTimeline({ current }: { current: string }) {
  const FLOW = [
    "pending_payment",
    "pending_confirmation",
    "confirmed",
    "shipping",
    "delivered",
  ];
  if (current === "cancelled") {
    return (
      <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800">
        Đơn hàng đã được huỷ. Liên hệ hotline nếu bạn cần hỗ trợ.
      </div>
    );
  }
  const currentIdx = FLOW.indexOf(current);
  return (
    <div className="grid grid-cols-5 gap-2">
      {FLOW.map((step, i) => {
        const passed = i <= currentIdx;
        const isCurrent = i === currentIdx;
        return (
          <div key={step} className="text-center">
            <div
              className={`mx-auto w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                isCurrent
                  ? "bg-brand-500 text-white ring-4 ring-brand-100"
                  : passed
                    ? "bg-brand-100 text-brand-700"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {i + 1}
            </div>
            <div className={`text-[10px] mt-1 ${passed ? "text-slate-700" : "text-slate-400"}`}>
              {STATUS[step].label.split(",")[0]}
            </div>
          </div>
        );
      })}
    </div>
  );
}
