import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/adminAuth";
import { createUser, listUsers, type AdminRole } from "@/lib/adminUsers";

export const runtime = "nodejs";

const ROLES: AdminRole[] = ["super_admin", "admin", "manager"];

async function requireSuperAdmin() {
  const me = await getCurrentUser();
  if (!me) return { error: "Unauthorized", status: 401, me: null };
  if (me.role !== "super_admin") return { error: "Forbidden", status: 403, me };
  return { error: null, status: 200, me };
}

export async function GET() {
  const auth = await requireSuperAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const users = await listUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body: {
    username?: string;
    email?: string;
    fullName?: string;
    password?: string;
    role?: AdminRole;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.username || !body.email || !body.fullName || !body.password) {
    return NextResponse.json(
      { error: "Thiếu trường bắt buộc" },
      { status: 400 },
    );
  }
  if (body.role && !ROLES.includes(body.role)) {
    return NextResponse.json({ error: "Role không hợp lệ" }, { status: 400 });
  }

  try {
    const created = await createUser({
      username: body.username,
      email: body.email,
      fullName: body.fullName,
      password: body.password,
      role: body.role ?? "admin",
      createdBy: auth.me!.id,
    });
    return NextResponse.json({ ok: true, user: created });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tạo thất bại" },
      { status: 400 },
    );
  }
}
