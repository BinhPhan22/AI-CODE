import { listSuppliers } from "@/lib/supplierStore";
import { listProducts } from "@/lib/productStore";
import SupplierManager from "@/components/admin/SupplierManager";

export const dynamic = "force-dynamic";

export default async function AdminSuppliersPage() {
  const [suppliers, products] = await Promise.all([listSuppliers(), listProducts()]);

  // Đếm số sản phẩm mỗi supplier
  const counts: Record<string, number> = {};
  for (const p of products) {
    if (p.supplierId) counts[p.supplierId] = (counts[p.supplierId] ?? 0) + 1;
  }
  const unassigned = products.filter((p) => !p.supplierId).length;

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Nhà cung cấp</h1>
        <p className="text-slate-600 mt-1">
          Quản lý các đối tác phân phối — admin-only, không hiển thị trên website.
        </p>
      </header>

      <SupplierManager initialSuppliers={suppliers} productCounts={counts} unassignedCount={unassigned} />
    </div>
  );
}
