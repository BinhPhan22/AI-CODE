import { NextRequest, NextResponse } from "next/server";
import { authenticateCustomer } from "@/lib/customerStore";
import { createCustomerSession } from "@/lib/customerAuth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.email || !body.password) {
    return NextResponse.json({ error: "Vui lòng nhập email và mật khẩu" }, { status: 400 });
  }
  const customer = await authenticateCustomer(body.email, body.password);
  if (!customer) {
    return NextResponse.json(
      { error: "Email hoặc mật khẩu không đúng" },
      { status: 401 },
    );
  }
  createCustomerSession(customer.id);
  return NextResponse.json({ ok: true, customer });
}
