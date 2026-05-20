import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { deleteSupplier, getSupplier, updateSupplier } from "@/lib/supplierStore";
import { listProducts } from "@/lib/productStore";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const updated = await updateSupplier(params.id, body);
  if (!updated) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });
  return NextResponse.json({ ok: true, supplier: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const target = await getSupplier(params.id);
  if (!target) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });

  // Gỡ supplierId khỏi tất cả sản phẩm đang dùng (không xoá sản phẩm)
  const products = await listProducts();
  const affected = products.filter((p) => p.supplierId === params.id);
  if (affected.length > 0) {
    const PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");
    const cleared = products.map((p) =>
      p.supplierId === params.id ? { ...p, supplierId: undefined } : p,
    );
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(cleared, null, 2), "utf8");
  }

  const ok = await deleteSupplier(params.id);
  if (!ok) return NextResponse.json({ error: "Xoá thất bại" }, { status: 400 });
  return NextResponse.json({ ok: true, affectedProducts: affected.length });
}
