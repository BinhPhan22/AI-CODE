import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getOrder } from "@/lib/orderStore";
import { formatVnd } from "@/lib/utils";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";

interface Props {
  params: { orderNumber: string };
}

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }: Props) {
  const order = await getOrder(params.orderNumber);
  if (!order) notFound();

  return (
    <div>
      <Link href="/admin/orders" className="text-sm text-slate-500 hover:text-brand-500 inline-flex items-center gap-1 mb-3">
        <ChevronLeft className="w-4 h-4" /> Quay lại danh sách
      </Link>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 font-mono">{order.orderNumber}</h1>
        <p className="text-slate-500 text-sm mt-1">
          Đặt lúc {new Date(order.createdAt).toLocaleString("vi-VN")} · Cập nhật{" "}
          {new Date(order.updatedAt).toLocaleString("vi-VN")}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Sản phẩm</h2>
            <ul className="divide-y divide-slate-100">
              {order.items.map((it) => (
                <li key={it.slug} className="py-3 flex justify-between text-sm">
                  <div>
                    <Link href={`/products/${it.slug}`} target="_blank" className="font-medium text-slate-900 hover:text-brand-500">
                      {it.name}
                    </Link>
                    <div className="text-xs text-slate-500">SL: {it.quantity} × {formatVnd(it.priceVnd)}</div>
                  </div>
                  <div className="font-semibold">{formatVnd(it.priceVnd * it.quantity)}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 text-sm border-t border-slate-100 pt-3">
              <Row label="Tạm tính" value={formatVnd(order.subtotalVnd)} />
              <Row label="Phí ship" value={order.shippingVnd === 0 ? "Miễn phí" : formatVnd(order.shippingVnd)} />
              <Row label="TỔNG" value={formatVnd(order.totalVnd)} bold />
            </div>
          </section>

          <section className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Địa chỉ giao</h2>
            <div className="text-sm text-slate-700 space-y-0.5">
              <div className="font-medium">{order.customer.name} · {order.customer.phone}</div>
              {order.customer.email && <div className="text-slate-500">{order.customer.email}</div>}
              <div>
                {order.customer.address}
                {order.customer.ward ? `, ${order.customer.ward}` : ""}, {order.customer.district}, {order.customer.city}
              </div>
              {order.customer.note && <div className="text-slate-500 italic mt-1">Ghi chú: {order.customer.note}</div>}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Trạng thái</h2>
            <OrderStatusSelect orderNumber={order.orderNumber} currentStatus={order.status} />
          </div>
          <div className="card text-sm">
            <h2 className="font-semibold text-slate-900 mb-3">Thanh toán</h2>
            <Row label="Phương thức" value={order.paymentMethod === "cod" ? "COD" : "QR"} />
            {order.paymentRef && <Row label="Tham chiếu" value={order.paymentRef} mono />}
            {order.transferContent && <Row label="Nội dung CK" value={order.transferContent} mono />}
            {order.qrImageUrl && (
              <a href={order.qrImageUrl} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline mt-2 inline-block">
                Xem QR code
              </a>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold, mono }: { label: string; value: string; bold?: boolean; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-500">{label}</span>
      <span className={`${bold ? "font-bold text-brand-500" : "text-slate-900"} ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </span>
    </div>
  );
}
