"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  QrCode,
  Banknote,
  Truck,
  AlertCircle,
} from "lucide-react";
import { formatVnd } from "@/lib/utils";
import { siteContent } from "@/data/siteContent";
import type { OrderRecord } from "@/lib/orderStore";

export default function ConfirmPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${orderNumber}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Không tải được đơn hàng");
        if (!cancelled) {
          setOrder(json.order);
          setLoading(false);
          // Nếu vẫn đang chờ thanh toán, poll tiếp
          if (json.order.status === "pending_payment") {
            timer = setTimeout(fetchOrder, 4000);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
          setLoading(false);
        }
      }
    }

    fetchOrder();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="container-content py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-500" />
        <p className="mt-3 text-slate-500">Đang tải đơn hàng...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-content py-20 text-center">
        <AlertCircle className="w-8 h-8 mx-auto text-rose-500" />
        <p className="mt-3 text-slate-700">{error || "Không tìm thấy đơn hàng"}</p>
        <Link href="/" className="btn-primary mt-4 inline-flex">
          Về trang chủ
        </Link>
      </div>
    );
  }

  const isQr = order.paymentMethod === "bank_qr";
  const isCod = order.paymentMethod === "cod";
  const isPaid =
    order.status !== "pending_payment" && order.status !== "cancelled";

  return (
    <div className="container-content py-8 max-w-3xl">
      {/* Header */}
      <header className="text-center mb-6">
        {isPaid ? (
          <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-500" />
        ) : (
          <Clock className="w-16 h-16 mx-auto text-amber-500" />
        )}
        <h1 className="text-2xl font-bold text-slate-900 mt-3">
          {isPaid ? "Đặt hàng thành công!" : "Vui lòng hoàn tất thanh toán"}
        </h1>
        <p className="text-slate-600 mt-1">
          Mã đơn hàng: <strong className="text-brand-500">{order.orderNumber}</strong>
        </p>
      </header>

      {/* QR thanh toán */}
      {isQr && !isPaid && (
        <section className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
            <div>
              {order.qrImageUrl ? (
                <div className="relative w-full aspect-square rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <Image
                    src={order.qrImageUrl}
                    alt="QR thanh toán"
                    fill
                    sizes="280px"
                    className="object-contain p-2"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="aspect-square rounded-xl bg-slate-100 flex items-center justify-center">
                  <QrCode className="w-12 h-12 text-slate-300" />
                </div>
              )}
              <p className="text-xs text-slate-500 mt-2 text-center">
                Quét bằng app ngân hàng hoặc Momo/ZaloPay
              </p>
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">Thông tin chuyển khoản</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {order.paymentProvider === "pay2s"
                  ? "Hệ thống sẽ tự xác nhận trong 1-2 phút sau khi bạn chuyển khoản."
                  : "Sau khi chuyển khoản, đơn sẽ được xác nhận thủ công trong vòng 1 giờ làm việc."}
              </p>

              <dl className="mt-4 space-y-3 text-sm">
                <CopyRow label="Ngân hàng" value={siteContent.bank.bankName} />
                <CopyRow label="Số tài khoản" value={siteContent.bank.accountNumber} mono />
                <CopyRow label="Chủ tài khoản" value={siteContent.bank.accountName} />
                <CopyRow label="Số tiền" value={formatVnd(order.totalVnd)} highlight />
                <CopyRow
                  label="Nội dung CK"
                  value={order.transferContent ?? `VIHEALTH ${order.orderNumber}`}
                  mono
                />
              </dl>

              <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                ⚠️ <strong>Chuyển khoản đúng số tiền và nội dung</strong> để hệ thống tự khớp đơn.
                Nếu sai, vui lòng liên hệ hotline {siteContent.contact.phone}.
              </div>

              <div className="mt-4 inline-flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Đang chờ thanh toán...
              </div>
            </div>
          </div>
        </section>
      )}

      {/* COD */}
      {isCod && (
        <section className="card mb-6 bg-emerald-50 border-emerald-200">
          <div className="flex gap-3">
            <Banknote className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-emerald-900">Thanh toán khi nhận hàng (COD)</h2>
              <p className="text-sm text-emerald-800 mt-1">
                Đơn hàng đã ghi nhận. Nhân viên giao hàng sẽ thu{" "}
                <strong>{formatVnd(order.totalVnd)}</strong> tiền mặt khi giao hàng. Bạn được phép
                kiểm tra hàng trước khi thanh toán.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Đã thanh toán */}
      {isPaid && isQr && (
        <section className="card mb-6 bg-emerald-50 border-emerald-200">
          <div className="flex gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-semibold text-emerald-900">Đã nhận thanh toán</h2>
              <p className="text-sm text-emerald-800 mt-1">
                Cảm ơn bạn! Đơn hàng đang được đóng gói và sẽ giao theo thời gian dự kiến.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Chi tiết đơn hàng */}
      <section className="card mb-6">
        <h2 className="font-semibold text-slate-900 mb-4">Chi tiết đơn hàng</h2>
        <ul className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <li key={item.slug} className="py-3 flex justify-between text-sm">
              <div>
                <Link
                  href={`/products/${item.slug}`}
                  className="font-medium text-slate-900 hover:text-brand-700"
                >
                  {item.name}
                </Link>
                <div className="text-xs text-slate-500">SL: {item.quantity}</div>
              </div>
              <div className="font-semibold text-slate-900">
                {formatVnd(item.priceVnd * item.quantity)}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 text-sm">
          <Row label="Tạm tính" value={formatVnd(order.subtotalVnd)} />
          <Row
            label="Phí vận chuyển"
            value={order.shippingVnd === 0 ? "Miễn phí" : formatVnd(order.shippingVnd)}
          />
          <div className="border-t border-slate-100 pt-2 flex justify-between">
            <span className="font-semibold">Tổng cộng</span>
            <span className="font-bold text-brand-500 text-lg">
              {formatVnd(order.totalVnd)}
            </span>
          </div>
        </div>
      </section>

      {/* Địa chỉ giao */}
      <section className="card mb-6">
        <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Truck className="w-4 h-4" /> Địa chỉ giao hàng
        </h2>
        <div className="text-sm text-slate-700 space-y-0.5">
          <div className="font-medium">
            {order.customer.name} · {order.customer.phone}
          </div>
          <div>
            {order.customer.address}
            {order.customer.ward ? `, ${order.customer.ward}` : ""},{" "}
            {order.customer.district}, {order.customer.city}
          </div>
          {order.customer.note && (
            <div className="text-slate-500 italic mt-1">Ghi chú: {order.customer.note}</div>
          )}
        </div>
      </section>

      <div className="flex gap-3 justify-center flex-wrap">
        <Link href="/products" className="btn-secondary">
          Tiếp tục mua sắm
        </Link>
        <Link href={`/orders/track?orderNumber=${order.orderNumber}`} className="btn-primary">
          Tra cứu đơn sau này
        </Link>
      </div>
      <p className="text-center text-xs text-slate-500 mt-3">
        💡 Lưu lại mã <strong className="font-mono">{order.orderNumber}</strong> + số điện thoại để tra cứu trạng thái đơn bất cứ lúc nào tại <Link href="/orders/track" className="text-brand-500 underline">trang tra cứu</Link>.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="text-slate-900 font-medium">{value}</span>
    </div>
  );
}

function CopyRow({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-start justify-between gap-2">
      <div className="text-xs text-slate-500 mt-1 w-28 shrink-0">{label}</div>
      <div className="flex-1 flex items-center gap-2 justify-end">
        <span
          className={`${mono ? "font-mono" : "font-medium"} ${
            highlight ? "text-brand-500 text-base font-bold" : "text-slate-900"
          }`}
        >
          {value}
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="text-slate-400 hover:text-brand-500"
          aria-label="Copy"
        >
          {copied ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
