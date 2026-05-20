import { NextRequest, NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customerAuth";
import { updateCustomer, type UpdateCustomerInput } from "@/lib/customerStore";

export const runtime = "nodejs";

export async function GET() {
  const customer = await getCurrentCustomer();
  if (!customer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ customer });
}

export async function PATCH(req: NextRequest) {
  const me = await getCurrentCustomer();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: UpdateCustomerInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const updated = await updateCustomer(me.id, body);
    return NextResponse.json({ ok: true, customer: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cập nhật thất bại" },
      { status: 400 },
    );
  }
}
