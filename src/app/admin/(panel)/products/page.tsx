import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil } from "lucide-react";
import { listProducts } from "@/lib/productStore";
import { getSupplierMap } from "@/lib/supplierStore";
import { formatVnd } from "@/lib/utils";
import AdminDeleteButton from "@/components/admin/AdminDeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, supplierMap] = await Promise.all([listProducts(), getSupplierMap()]);
  return (
    <div>
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sản phẩm</h1>
          <p className="text-slate-600 mt-1">{products.length} sản phẩm trong catalog</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </Link>
      </header>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500 border-b border-slate-100">
            <tr>
              <th className="py-2 font-medium">Sản phẩm</th>
              <th className="py-2 font-medium">Danh mục</th>
              <th className="py-2 font-medium">Nhà cung cấp</th>
              <th className="py-2 font-medium">Giá bán / Vốn</th>
              <th className="py-2 font-medium">Đánh giá</th>
              <th className="py-2 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <Image src={p.thumbnail} alt="" fill sizes="48px" className="object-cover" />
                    </div>
                    <div>
                      <div className="font-medium text-slate-900 line-clamp-1">{p.name}</div>
                      <div className="text-xs text-slate-500">{p.brand}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 text-slate-700">{p.category}</td>
                <td className="py-3 text-slate-700 text-xs">
                  {p.supplierId ? (
                    supplierMap.get(p.supplierId)?.shortName ?? supplierMap.get(p.supplierId)?.name ?? <span className="text-slate-400">{p.supplierId}</span>
                  ) : (
                    <span className="text-slate-400 italic">Chưa gán</span>
                  )}
                </td>
                <td className="py-3 text-xs">
                  <div className="font-semibold text-slate-900">{formatVnd(p.priceVnd)}</div>
                  {p.costVnd ? (
                    <div className="text-slate-500">
                      Vốn: {formatVnd(p.costVnd)}
                      <span className="ml-1 text-emerald-600 font-medium">
                        +{Math.round(((p.priceVnd - p.costVnd) / p.priceVnd) * 100)}%
                      </span>
                    </div>
                  ) : (
                    <div className="text-slate-400 italic">Chưa có giá vốn</div>
                  )}
                </td>
                <td className="py-3 text-slate-600">⭐ {p.rating.toFixed(1)} ({p.reviewCount})</td>
                <td className="py-3 text-right">
                  <div className="inline-flex gap-1">
                    <Link
                      href={`/admin/products/${p.slug}/edit`}
                      className="p-2 rounded-lg text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                      aria-label="Sửa"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <AdminDeleteButton
                      label="Xoá sản phẩm"
                      apiUrl={`/api/admin/products/${p.slug}`}
                      confirmText={`Xoá "${p.name}"?`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
