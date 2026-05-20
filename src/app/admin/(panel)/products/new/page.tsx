import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { listSuppliers } from "@/lib/supplierStore";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const suppliers = await listSuppliers();
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-slate-500 hover:text-brand-500 inline-flex items-center gap-1 mb-3">
        <ChevronLeft className="w-4 h-4" /> Quay lại danh sách
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Thêm sản phẩm mới</h1>
      <ProductForm mode="create" suppliers={suppliers} />
    </div>
  );
}
