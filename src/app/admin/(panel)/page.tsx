import Link from "next/link";
import { Package, Receipt, BookOpen, FileText, Settings, ArrowRight, Users } from "lucide-react";
import { listOrders } from "@/lib/orderStore";
import { listProducts } from "@/lib/productStore";
import { listDocuments } from "@/lib/knowledgeBase";
import { listUsers } from "@/lib/adminUsers";
import { formatVnd } from "@/lib/utils";
import { getCurrentUser } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [orders, products, kbDocs, users, me] = await Promise.all([
    listOrders(),
    listProducts(),
    listDocuments(),
    listUsers(),
    getCurrentUser(),
  ]);

  const recentOrders = orders.slice(0, 5);
  const pendingPayment = orders.filter((o) => o.status === "pending_payment").length;
  const pendingConfirmation = orders.filter((o) => o.status === "pending_confirmation").length;
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "pending_payment")
    .reduce((acc, o) => acc + o.totalVnd, 0);

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Chào {me?.fullName ?? "bạn"} 👋
        </h1>
        <p className="text-slate-600 mt-1">Theo dõi nhanh hoạt động của ViHealth.vn</p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <Stat label="Sản phẩm" value={products.length} icon={Package} href="/admin/products" />
        <Stat label="Đơn hàng" value={orders.length} icon={Receipt} href="/admin/orders" sub={`${pendingPayment + pendingConfirmation} cần xử lý`} />
        <Stat label="Tài liệu KB" value={kbDocs.length} icon={BookOpen} href="/admin/knowledge" />
        <Stat label="Tài khoản admin" value={users.length} icon={Users} href={me?.role === "super_admin" ? "/admin/users" : undefined} />
        <Stat label="Doanh thu" value={formatVnd(totalRevenue)} icon={Receipt} small />
      </div>

      {/* Đơn cần xử lý */}
      {(pendingPayment > 0 || pendingConfirmation > 0) && (
        <div className="card mb-6 bg-amber-50 border-amber-200">
          <h2 className="font-semibold text-amber-900">⚠️ Có đơn hàng cần chú ý</h2>
          <ul className="mt-2 space-y-1 text-sm text-amber-800">
            {pendingPayment > 0 && <li>• {pendingPayment} đơn đang chờ thanh toán QR</li>}
            {pendingConfirmation > 0 && <li>• {pendingConfirmation} đơn đã thanh toán, chờ xác nhận để giao</li>}
          </ul>
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-amber-900 mt-2 hover:underline">
            Xem chi tiết <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Recent orders */}
      <section className="card mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900">Đơn hàng gần đây</h2>
          <Link href="/admin/orders" className="text-sm text-brand-500 hover:underline">Xem tất cả</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">Chưa có đơn hàng nào.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2 font-medium">Mã đơn</th>
                <th className="py-2 font-medium">Khách hàng</th>
                <th className="py-2 font-medium">Tổng</th>
                <th className="py-2 font-medium">Thanh toán</th>
                <th className="py-2 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.orderNumber} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="py-3">
                    <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-brand-500 hover:underline">
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-3 text-slate-700">{o.customer.name}</td>
                  <td className="py-3 font-medium">{formatVnd(o.totalVnd)}</td>
                  <td className="py-3 text-xs">
                    {o.paymentMethod === "cod" ? "COD" : "QR"}
                  </td>
                  <td className="py-3">
                    <StatusChip status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Quick actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickAction href="/admin/reports" icon={Receipt} label="Xem báo cáo doanh thu" />
        <QuickAction href="/admin/products/new" icon={Package} label="Thêm sản phẩm mới" />
        <QuickAction href="/admin/knowledge" icon={BookOpen} label="Upload tài liệu cho AI" />
        <QuickAction href="/admin/content" icon={FileText} label="Sửa nội dung trang" />
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  href,
  sub,
  small,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  sub?: string;
  small?: boolean;
}) {
  const inner = (
    <div className="card hover:border-brand-300 transition">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">{label}</div>
        <Icon className="w-4 h-4 text-slate-400" />
      </div>
      <div className={`${small ? "text-xl" : "text-3xl"} font-bold text-slate-900 mt-1`}>{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link href={href} className="card flex items-center gap-3 hover:border-brand-300 hover:bg-brand-50 transition">
      <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center">
        <Icon className="w-5 h-5 text-brand-500" />
      </div>
      <span className="font-medium text-slate-900 text-sm">{label}</span>
    </Link>
  );
}

function StatusChip({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending_payment: "bg-amber-100 text-amber-800",
    pending_confirmation: "bg-sky-100 text-sky-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipping: "bg-purple-100 text-purple-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-rose-100 text-rose-800",
  };
  const labels: Record<string, string> = {
    pending_payment: "Chờ thanh toán",
    pending_confirmation: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    delivered: "Đã giao",
    cancelled: "Đã huỷ",
  };
  return (
    <span className={`chip text-xs ${styles[status] ?? "bg-slate-100 text-slate-700"}`}>
      {labels[status] ?? status}
    </span>
  );
}
