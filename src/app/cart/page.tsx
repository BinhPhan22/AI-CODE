"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Truck,
  ShieldCheck,
  Tag,
  Trash2,
  Banknote,
  QrCode,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/store/cart";
import { formatVnd } from "@/lib/utils";
import ProvinceSelect from "@/components/ProvinceSelect";

type PaymentMethod = "cod" | "bank_qr";

export default function CartPage() {
  const router = useRouter();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = useCart((s) => s.subtotal());

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank_qr");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const shipping = subtotal >= 500_000 ? 0 : subtotal === 0 ? 0 : 30_000;
  const total = subtotal + shipping;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lines.length === 0) return;
    setSubmitting(true);
    setError("");

    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: data.name,
            phone: data.phone,
            email: data.email,
            address: data.address,
            ward: data.ward,
            district: data.district,
            city: data.city,
            note: data.note,
          },
          items: lines.map((l) => ({
            slug: l.slug,
            name: l.name,
            quantity: l.quantity,
            priceVnd: l.priceVnd,
          })),
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Đặt hàng thất bại");
      // Clear cart trước khi chuyển trang
      useCart.getState().clear();
      router.push(`/cart/confirm/${json.order.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="container-content py-12 text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Giỏ hàng trống</h1>
        <p className="text-slate-600">Khám phá sản phẩm và bắt đầu mua sắm thôi!</p>
        <Link href="/products" className="btn-primary mt-5 inline-flex">
          Xem sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="container-content py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Giỏ hàng & Thanh toán</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left: items + form */}
        <div className="space-y-6">
          {/* Items */}
          <section className="card">
            <h2 className="font-semibold text-slate-900 mb-4">Sản phẩm ({lines.length})</h2>
            <ul className="divide-y divide-slate-100">
              {lines.map((l) => (
                <li key={l.slug} className="py-3 flex gap-3">
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-50 shrink-0">
                    <Image src={l.thumbnail} alt={l.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${l.slug}`}
                      className="font-medium text-slate-900 line-clamp-2 hover:text-brand-700"
                    >
                      {l.name}
                    </Link>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-slate-200 text-sm">
                        <button
                          type="button"
                          onClick={() => setQty(l.slug, l.quantity - 1)}
                          className="w-8 h-8 hover:bg-slate-50"
                        >
                          −
                        </button>
                        <span className="w-8 text-center">{l.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQty(l.slug, l.quantity + 1)}
                          className="w-8 h-8 hover:bg-slate-50"
                        >
                          +
                        </button>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="font-semibold text-brand-dark">
                          {formatVnd(l.priceVnd * l.quantity)}
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(l.slug)}
                          className="text-slate-400 hover:text-rose-500"
                          aria-label="Xoá"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Địa chỉ giao */}
          <section className="card">
            <h2 className="font-semibold text-slate-900 mb-4">Địa chỉ giao hàng</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input name="name" required className="input" placeholder="Họ và tên *" />
              <input name="phone" required className="input" placeholder="Số điện thoại *" />
              <input name="email" type="email" className="input sm:col-span-2" placeholder="Email (để nhận xác nhận đơn)" />
              <input name="address" required className="input sm:col-span-2" placeholder="Địa chỉ (số nhà, đường) *" />
              <input name="ward" className="input" placeholder="Phường/Xã" />
              <input name="district" required className="input" placeholder="Quận/Huyện *" />
              <div className="sm:col-span-2">
                <ProvinceSelect name="city" required className="input" />
                <span className="text-xs text-slate-500 mt-1 block">
                  Danh sách 34 tỉnh/thành sau sáp nhập 2025
                </span>
              </div>
              <textarea
                name="note"
                className="input sm:col-span-2"
                rows={2}
                placeholder="Ghi chú đơn hàng (tuỳ chọn)"
              />
            </div>
          </section>

          {/* Thanh toán */}
          <section className="card">
            <h2 className="font-semibold text-slate-900 mb-4">Phương thức thanh toán</h2>
            <div className="space-y-2">
              <PayOption
                value="bank_qr"
                current={paymentMethod}
                onChange={setPaymentMethod}
                icon={<QrCode className="w-5 h-5" />}
                label="Chuyển khoản qua QR (khuyên dùng)"
                desc="Hệ thống tự sinh mã QR có sẵn số tiền — quét bằng app ngân hàng, xác nhận tự động."
              />
              <PayOption
                value="cod"
                current={paymentMethod}
                onChange={setPaymentMethod}
                icon={<Banknote className="w-5 h-5" />}
                label="Thanh toán khi nhận hàng (COD)"
                desc="Kiểm tra hàng trước khi trả tiền mặt cho nhân viên giao hàng."
              />
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex gap-2 text-sm text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}
        </div>

        {/* Right: tổng */}
        <aside className="lg:sticky lg:top-20 self-start space-y-4">
          <div className="card space-y-3">
            <h2 className="font-semibold text-slate-900">Tổng đơn</h2>
            <Row label="Tạm tính" value={formatVnd(subtotal)} />
            <Row
              label="Phí vận chuyển"
              value={shipping === 0 ? "Miễn phí" : formatVnd(shipping)}
            />
            <div className="border-t border-slate-100 pt-3 flex justify-between">
              <span className="font-semibold">Tổng cộng</span>
              <span className="font-bold text-brand-dark text-lg">{formatVnd(total)}</span>
            </div>

            <div className="flex gap-2 pt-2">
              <input className="input" placeholder="Mã giảm giá" />
              <button type="button" className="btn-secondary px-3" aria-label="Áp dụng mã">
                <Tag className="w-4 h-4" />
              </button>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3 mt-2">
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang xử lý...
                </>
              ) : paymentMethod === "bank_qr" ? (
                "Đặt hàng & lấy QR thanh toán"
              ) : (
                "Đặt hàng (COD)"
              )}
            </button>
            <p className="text-xs text-center text-slate-500">
              Bằng cách đặt hàng, bạn đồng ý với{" "}
              <Link href="/policy/terms" className="text-brand-700 underline">
                Điều khoản
              </Link>{" "}
              &amp;{" "}
              <Link href="/policy/privacy" className="text-brand-700 underline">
                Bảo mật
              </Link>
              .
            </p>
          </div>

          <div className="card text-sm text-slate-600 space-y-2">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-500" /> Giao 2h tại Hà Nội &amp; TP.HCM
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-500" /> Đổi trả 30 ngày, chính hãng
            </div>
          </div>
        </aside>
      </div>
    </form>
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

function PayOption({
  value,
  current,
  onChange,
  icon,
  label,
  desc,
}: {
  value: PaymentMethod;
  current: PaymentMethod;
  onChange: (v: PaymentMethod) => void;
  icon: React.ReactNode;
  label: string;
  desc: string;
}) {
  const active = current === value;
  return (
    <label
      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
        active ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:border-brand-300"
      }`}
    >
      <input
        type="radio"
        name="payment"
        value={value}
        checked={active}
        onChange={() => onChange(value)}
        className="mt-1 text-brand-500 focus:ring-brand-500"
      />
      <div className="text-brand-500 mt-0.5">{icon}</div>
      <div>
        <div className="font-medium text-slate-900">{label}</div>
        <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
      </div>
    </label>
  );
}
