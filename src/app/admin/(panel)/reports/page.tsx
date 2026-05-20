import { buildReport, type Period } from "@/lib/reports";
import { formatVnd } from "@/lib/utils";
import Link from "next/link";
import {
  TrendingUp,
  ShoppingCart,
  Package,
  Trophy,
  Building2,
  Tag,
  Clock,
  PieChart,
} from "lucide-react";
import ReportPeriodPicker from "@/components/admin/ReportPeriodPicker";
import RevenueChart from "@/components/admin/RevenueChart";

export const dynamic = "force-dynamic";

interface SearchParams {
  period?: Period;
  from?: string;
  to?: string;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const period: Period = searchParams.period ?? "month";
  const report = await buildReport(period, searchParams.from, searchParams.to, 15);
  const { summary, trend, topProducts, bySupplier, byCategory, pendingPaymentValue } = report;

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Báo cáo doanh thu</h1>
        <p className="text-slate-600 mt-1">
          Theo dõi doanh số, lợi nhuận và sản phẩm bán chạy. Khoảng thời gian:{" "}
          <strong>{summary.range.label}</strong>
        </p>
      </header>

      <ReportPeriodPicker current={period} from={searchParams.from} to={searchParams.to} />

      {/* === Summary cards === */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <SummaryCard
          icon={TrendingUp}
          label="Doanh thu"
          value={formatVnd(summary.totalRevenue)}
          tone="brand"
        />
        <SummaryCard
          icon={ShoppingCart}
          label="Đơn đã bán"
          value={summary.soldOrders.toString()}
          sub={`/ ${summary.totalOrders} tổng đơn`}
        />
        <SummaryCard
          icon={Package}
          label="Sản phẩm bán"
          value={summary.totalItems.toString()}
          sub="món hàng"
        />
        <SummaryCard
          icon={Tag}
          label="Giá trị TB / đơn"
          value={formatVnd(summary.averageOrderValue)}
        />
        <SummaryCard
          icon={PieChart}
          label="Lợi nhuận ước tính"
          value={formatVnd(summary.estimatedProfit)}
          sub={`${summary.profitMargin.toFixed(1)}% margin`}
          tone="emerald"
        />
        <SummaryCard
          icon={Clock}
          label="Chờ thanh toán"
          value={formatVnd(pendingPaymentValue)}
          sub={`${summary.pendingOrders} đơn`}
          tone="amber"
        />
      </div>

      {/* === Trend chart === */}
      <section className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Xu hướng doanh thu</h2>
          <span className="text-xs text-slate-500">{trend.length} điểm dữ liệu</span>
        </div>
        <RevenueChart buckets={trend} />
      </section>

      {/* === Two-column: top products + by supplier === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top products */}
        <section className="card">
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Top sản phẩm bán chạy
          </h2>
          {topProducts.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">Chưa có dữ liệu.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topProducts.map((p, i) => (
                <li key={p.slug} className="py-2.5 flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    i === 0 ? "bg-amber-100 text-amber-700" :
                    i === 1 ? "bg-slate-200 text-slate-700" :
                    i === 2 ? "bg-orange-100 text-orange-800" :
                    "bg-slate-50 text-slate-500"
                  }`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/admin/products/${p.slug}/edit`}
                      className="font-medium text-slate-900 hover:text-brand-500 line-clamp-1 text-sm"
                    >
                      {p.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {p.quantity} đã bán · {p.orderCount} đơn{p.supplierName ? ` · ${p.supplierName}` : ""}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <div className="font-semibold text-brand-500">{formatVnd(p.revenue)}</div>
                    {p.estimatedProfit > 0 && (
                      <div className="text-xs text-emerald-600">+{formatVnd(p.estimatedProfit)}</div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* By supplier */}
        <section className="card">
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-brand-500" /> Doanh thu theo nhà cung cấp
          </h2>
          {bySupplier.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">Chưa có dữ liệu.</p>
          ) : (
            <ul className="space-y-2.5">
              {bySupplier.map((s) => (
                <li key={s.supplierId}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-slate-900">{s.supplierName}</span>
                    <span className="font-semibold text-brand-500">{formatVnd(s.revenue)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500"
                        style={{ width: `${Math.max(2, s.share)}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 w-12 text-right">
                      {s.share.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {s.productCount} SP · {s.quantity} bán
                    {s.estimatedProfit > 0 && ` · LN ${formatVnd(s.estimatedProfit)}`}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* === By category === */}
      <section className="card mb-6">
        <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Tag className="w-4 h-4 text-accent-500" /> Doanh thu theo danh mục
        </h2>
        {byCategory.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">Chưa có dữ liệu.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2 font-medium">Danh mục</th>
                  <th className="py-2 font-medium text-right">Số lượng bán</th>
                  <th className="py-2 font-medium text-right">Doanh thu</th>
                  <th className="py-2 font-medium text-right">Tỉ trọng</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((c) => (
                  <tr key={c.category} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 font-medium text-slate-900">{c.category}</td>
                    <td className="py-3 text-right">{c.quantity}</td>
                    <td className="py-3 text-right font-semibold text-brand-500">
                      {formatVnd(c.revenue)}
                    </td>
                    <td className="py-3 text-right text-slate-600">{c.share.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="card text-xs text-slate-500">
        <strong>💡 Cách tính:</strong> Đơn được tính vào doanh thu khi có trạng thái{" "}
        <em>chờ xác nhận → đã xác nhận → đang giao → đã giao</em>. Đơn{" "}
        <em>chờ thanh toán</em> hoặc <em>đã huỷ</em> không tính. Lợi nhuận ước tính dựa vào{" "}
        <em>giá vốn</em> nhập tại trang sản phẩm — sản phẩm chưa có giá vốn sẽ không cộng vào lợi nhuận.
      </div>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  sub,
  tone = "default",
}: {
  icon: any;
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "brand" | "amber" | "emerald";
}) {
  const toneClass: Record<string, string> = {
    default: "text-slate-900",
    brand: "text-brand-500",
    amber: "text-amber-600",
    emerald: "text-emerald-600",
  };
  return (
    <div className="card">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <div className={`text-xl font-bold mt-1 ${toneClass[tone]}`}>{value}</div>
      {sub && <div className="text-[11px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}
