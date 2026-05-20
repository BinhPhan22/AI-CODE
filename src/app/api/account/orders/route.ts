import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/customerAuth";
import { listOrdersByCustomer } from "@/lib/orderStore";

export const runtime = "nodejs";

export async function GET() {
  const me = await getCurrentCustomer();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await listOrdersByCustomer(me.id);
  return NextResponse.json({ orders });
}
