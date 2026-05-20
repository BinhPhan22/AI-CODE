import { NextRequest, NextResponse } from "next/server";
import { createCustomer } from "@/lib/customerStore";
import { createCustomerSession } from "@/lib/customerAuth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { email?: string; fullName?: string; password?: string; phone?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.email || !body.fullName || !body.password) {
    return NextResponse.json({ error: "Vui lòng nhập đủ thông tin" }, { status: 400 });
  }
  try {
    const customer = await createCustomer({
      email: body.email,
      fullName: body.fullName,
      password: body.password,
      phone: body.phone,
    });
    // auto-login sau signup
    createCustomerSession(customer.id);
    return NextResponse.json({ ok: true, customer });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Đăng ký thất bại" },
      { status: 400 },
    );
  }
}
