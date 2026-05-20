import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createSupplier, listSuppliers } from "@/lib/supplierStore";

export const runtime = "nodejs";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const suppliers = await listSuppliers();
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.name) {
    return NextResponse.json({ error: "Thiếu tên nhà cung cấp" }, { status: 400 });
  }
  try {
    const created = await createSupplier({
      name: body.name,
      shortName: body.shortName,
      taxCode: body.taxCode,
      contactName: body.contactName,
      email: body.email,
      phone: body.phone,
      address: body.address,
      notes: body.notes,
      isActive: body.isActive ?? true,
    });
    return NextResponse.json({ ok: true, supplier: created });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tạo thất bại" },
      { status: 400 },
    );
  }
}
