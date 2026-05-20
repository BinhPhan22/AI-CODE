import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/adminAuth";
import {
  deleteUser,
  getUserById,
  updateUser,
  type AdminRole,
  type UpdateUserInput,
} from "@/lib/adminUsers";

export const runtime = "nodejs";

const ROLES: AdminRole[] = ["super_admin", "admin", "manager"];

async function requireSuperAdmin() {
  const me = await getCurrentUser();
  if (!me) return { error: "Unauthorized", status: 401, me: null };
  if (me.role !== "super_admin") return { error: "Forbidden", status: 403, me };
  return { error: null, status: 200, me };
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await requireSuperAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body: UpdateUserInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (body.role && !ROLES.includes(body.role)) {
    return NextResponse.json({ error: "Role không hợp lệ" }, { status: 400 });
  }

  // Không cho user tự hạ quyền hoặc tự vô hiệu hoá
  if (params.id === auth.me!.id) {
    if (body.role && body.role !== auth.me!.role) {
      return NextResponse.json(
        { error: "Không thể tự đổi vai trò của chính mình" },
        { status: 400 },
      );
    }
    if (body.isActive === false) {
      return NextResponse.json(
        { error: "Không thể tự vô hiệu hoá chính mình" },
        { status: 400 },
      );
    }
  }

  try {
    const updated = await updateUser(params.id, body);
    return NextResponse.json({ ok: true, user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cập nhật thất bại" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await requireSuperAdmin();
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  if (params.id === auth.me!.id) {
    return NextResponse.json(
      { error: "Không thể tự xoá chính mình" },
      { status: 400 },
    );
  }
  const target = await getUserById(params.id);
  if (!target) return NextResponse.json({ error: "Không tìm thấy" }, { status: 404 });

  try {
    await deleteUser(params.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Xoá thất bại" },
      { status: 400 },
    );
  }
}
