import { NextResponse } from "next/server";
import { destroyCustomerSession } from "@/lib/customerAuth";

export const runtime = "nodejs";

export async function POST() {
  destroyCustomerSession();
  return NextResponse.json({ ok: true });
}
