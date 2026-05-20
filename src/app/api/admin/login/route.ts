import { NextRequest, NextResponse } from "next/server";
import { createAdminSession } from "@/lib/adminAuth";
import { authenticate } from "@/lib/adminUsers";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.username || !body.password) {
    return NextResponse.json(
      { error: "Vui lòng nhập username và mật khẩu" },
      { status: 400 },
    );
  }

  const result = await authenticate(body.username, body.password);
  if (!result) {
    return NextResponse.json(
      { error: "Username hoặc mật khẩu không đúng" },
      { status: 401 },
    );
  }
  createAdminSession(result.user.id, result.user.role);
  return NextResponse.json({
    ok: true,
    user: result.user,
    bootstrapped: result.bootstrapped ?? false,
  });
}
