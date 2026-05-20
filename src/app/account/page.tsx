import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { User, Heart, Package, Settings, Sparkles } from "lucide-react";
import { getCurrentCustomer } from "@/lib/customerAuth";
import { listOrdersByCustomer } from "@/lib/orderStore";
import { formatVnd } from "@/lib/utils";
import HealthProfileEditor from "@/components/HealthProfileEditor";
import CustomerLogoutButton from "@/components/CustomerLogoutButton";
import ProfileFormClient from "@/components/ProfileFormClient";

export const metadata: Metadata = { title: "Tài khoản" };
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

export default async function AccountPage() {
  const me = await getCurrentCustomer();
  if (!me) redirect("/account/login");

  const orders = await listOrdersByCustomer(me.id);
  const totalSpent = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "pending_payment")
    .reduce((acc, o) => acc + o.totalVnd, 0);

  return (
    <div className="container-content py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <aside className="card h-fit">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-300 to-accent-300 flex items-center justify-center text-white font-bold text-lg">
              {me.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-slate-900 truncate">{me.fullName}</div>
              <div className="text-xs text-slate-500 truncate">{me.email}</div>
            </div>
          </div>
          <nav className="mt-3 space-y-1">
            <a href="#profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">
              <User className="w-4 h-4" /> Hồ sơ
            </a>
            <a href="#health" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">
              <Heart className="w-4 h-4" /> Sức khoẻ cá nhân
            </a>
            <a href="#orders" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">
              <Package className="w-4 h-4" /> Lịch sử mua hàng
            </a>
            <Link href="/orders/track" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700">
              <Settings className="w-4 h-4" /> Tra cứu đơn vãng lai
            </Link>
            <CustomerLogoutButton />
          </nav>
        </aside>

        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <StatBox label="Đơn đã mua" value={orders.length.toString()} />
            <StatBox label="Đã chi tiêu" value={formatVnd(totalSpent)} />
            <StatBox
              label="Hồ sơ sức khoẻ"
              value={me.healthProfile ? "Đã setup" : "Chưa setup"}
              accent={!me.healthProfile}
            />
          </div>

          <section id="profile" className="card">
            <h2 className="font-semibold text-slate-900 mb-1">Hồ sơ cơ bản</h2>
            <p className="text-sm text-slate-600 mb-4">Thông tin tài khoản cá nhân.</p>
            <ProfileFormClient
              initialFullName={me.fullName}
              email={me.email}
              initialPhone={me.phone}
            />
          </section>

          <section id="health" className="card">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h2 className="font-semibold text-slate-900">Hồ sơ sức khoẻ</h2>
                <p className="text-sm text-slate-600">
                  AI sẽ tự dùng thông tin này khi bạn trò chuyện. Không bắt buộc.
                </p>
              </div>
              <span className="chip bg-brand-50 text-brand-700">
                <Sparkles className="w-3 h-3 mr-1" /> Cho AI
              </span>
            </div>
            <HealthProfileEditor initial={me.healthProfile} />
          </section>

          <section id="orders" className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Lịch sử mua hàng</h2>
            {orders.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <Package className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm">Bạn chưa có đơn hàng nào.</p>
                <Link href="/products" className="btn-primary mt-3 inline-flex">
                  Mua sắm ngay
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-slate-500 border-b border-slate-100">
                    <tr>
                      <th className="py-2 font-medium">Mã đơn</th>
                      <th className="py-2 font-medium">Ngày</th>
                      <th className="py-2 font-medium">Số món</th>
                      <th className="py-2 font-medium">Tổng</th>
                      <th className="py-2 font-medium">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.orderNumber} className="border-b border-slate-50 last:border-0">
                        <td className="py-3">
                          <Link
                            href={`/cart/confirm/${o.orderNumber}`}
                            className="font-mono text-brand-500 hover:underline text-xs"
                          >
                            {o.orderNumber}
                          </Link>
                        </td>
                        <td className="py-3 text-slate-600 text-xs">
                          {new Date(o.createdAt).toLocaleDateString("vi-VN")}
                        </td>
                        <td className="py-3 text-slate-700">{o.items.length}</td>
                        <td className="py-3 font-medium">{formatVnd(o.totalVnd)}</td>
                        <td className="py-3">
                          <span className={`chip text-xs ${STATUS_COLOR[o.status]}`}>
                            {STATUS_LABEL[o.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`card ${accent ? "bg-amber-50 border-amber-200" : ""}`}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-lg font-bold mt-1 ${accent ? "text-amber-700" : "text-slate-900"}`}>
        {value}
      </div>
    </div>
  );
}
