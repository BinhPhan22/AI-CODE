import Link from "next/link";
import { listOrders } from "@/lib/orderStore";
import { formatVnd } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Chờ thanh toán",
  pending_confirmation: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã huỷ",
};

const STATUS_COLOR: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  pending_confirmation: "bg-sky-100 text-sky-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipping: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export default async function AdminOrdersPage() {
  const orders = await listOrders();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Đơn hàng</h1>
        <p className="text-slate-600 mt-1">Tổng {orders.length} đơn</p>
      </header>

      <div className="card overflow-x-auto">
        {orders.length === 0 ? (
          <p className="text-sm text-slate-500 py-12 text-center">Chưa có đơn hàng nào.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2 font-medium">Mã đơn</th>
                <th className="py-2 font-medium">Ngày đặt</th>
                <th className="py-2 font-medium">Khách hàng</th>
                <th className="py-2 font-medium">SDT</th>
                <th className="py-2 font-medium">Tổng</th>
                <th className="py-2 font-medium">Thanh toán</th>
                <th className="py-2 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderNumber} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="py-3">
                    <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-brand-500 hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-600 text-xs">
                    {new Date(o.createdAt).toLocaleString("vi-VN")}
                  </td>
                  <td className="py-3 text-slate-700">{o.customer.name}</td>
                  <td className="py-3 text-slate-600 font-mono text-xs">{o.customer.phone}</td>
                  <td className="py-3 font-medium">{formatVnd(o.totalVnd)}</td>
                  <td className="py-3 text-xs uppercase">{o.paymentMethod === "cod" ? "COD" : "QR"}</td>
                  <td className="py-3">
                    <span className={`chip text-xs ${STATUS_COLOR[o.status]}`}>
                      {STATUS_LABEL[o.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
