import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { getProduct } from "@/lib/productStore";
import { listSuppliers } from "@/lib/supplierStore";

interface Props {
  params: { slug: string };
}

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: Props) {
  const [product, suppliers] = await Promise.all([
    getProduct(params.slug),
    listSuppliers(),
  ]);
  if (!product) notFound();
  return (
    <div>
      <Link href="/admin/products" className="text-sm text-slate-500 hover:text-brand-500 inline-flex items-center gap-1 mb-3">
        <ChevronLeft className="w-4 h-4" /> Quay lại danh sách
      </Link>
      <h1 className="text-2xl font-bold text-slate-900 mb-1">Sửa sản phẩm</h1>
      <p className="text-slate-600 mb-6 font-mono text-sm">{product.slug}</p>
      <ProductForm mode="edit" initial={product} suppliers={suppliers} />
    </div>
  );
}
