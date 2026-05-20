import { redirect } from "next/navigation";
import { listUsers } from "@/lib/adminUsers";
import { getCurrentUser, ROLE_LABELS } from "@/lib/adminAuth";
import UserCreateForm from "@/components/admin/UserCreateForm";
import UserRowActions from "@/components/admin/UserRowActions";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/admin/login");
  if (me.role !== "super_admin") {
    return (
      <div className="card flex gap-3 bg-amber-50 border-amber-200">
        <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h2 className="font-semibold text-amber-900">Không có quyền</h2>
          <p className="text-sm text-amber-800 mt-1">
            Chỉ <strong>super_admin</strong> mới quản lý được tài khoản admin. Bạn đang là{" "}
            <strong>{ROLE_LABELS[me.role]}</strong>.
          </p>
        </div>
      </div>
    );
  }

  const users = await listUsers();

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tài khoản admin</h1>
        <p className="text-slate-600 mt-1">
          Tạo và quản lý tài khoản cho team quản trị ({users.length} tài khoản)
        </p>
      </header>

      <section className="mb-6">
        <h2 className="font-semibold text-slate-900 mb-3">Tạo tài khoản mới</h2>
        <UserCreateForm />
      </section>

      <section>
        <h2 className="font-semibold text-slate-900 mb-3">Danh sách tài khoản</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2 font-medium">Username</th>
                <th className="py-2 font-medium">Họ tên</th>
                <th className="py-2 font-medium">Email</th>
                <th className="py-2 font-medium">Vai trò</th>
                <th className="py-2 font-medium">Trạng thái</th>
                <th className="py-2 font-medium">Đăng nhập gần nhất</th>
                <th className="py-2 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 font-mono">{u.username}{u.id === me.id && <span className="ml-2 chip bg-brand-50 text-brand-700 text-[10px]">bạn</span>}</td>
                  <td className="py-3 text-slate-700">{u.fullName}</td>
                  <td className="py-3 text-slate-600">{u.email}</td>
                  <td className="py-3">
                    <RoleChip role={u.role} />
                  </td>
                  <td className="py-3">
                    {u.isActive ? (
                      <span className="chip bg-emerald-100 text-emerald-700 text-xs">Hoạt động</span>
                    ) : (
                      <span className="chip bg-slate-100 text-slate-500 text-xs">Vô hiệu</span>
                    )}
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString("vi-VN") : "—"}
                  </td>
                  <td className="py-3 text-right">
                    <UserRowActions user={u} isSelf={u.id === me.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 card bg-slate-50 text-sm text-slate-700">
        <h3 className="font-semibold text-slate-900 mb-2">Vai trò &amp; quyền hạn</h3>
        <ul className="space-y-1 list-disc pl-5">
          <li><strong>Super Admin:</strong> toàn quyền + quản lý tài khoản admin.</li>
          <li><strong>Quản trị (admin):</strong> CRUD sản phẩm, đơn hàng, nội dung, kho kiến thức — KHÔNG quản lý tài khoản.</li>
          <li><strong>Quản lý (manager):</strong> xem dashboard và đơn hàng, cập nhật trạng thái đơn — không sửa sản phẩm.</li>
        </ul>
      </div>
    </div>
  );
}

function RoleChip({ role }: { role: "super_admin" | "admin" | "manager" }) {
  const style: Record<string, string> = {
    super_admin: "bg-brand-100 text-brand-800",
    admin: "bg-sky-100 text-sky-800",
    manager: "bg-slate-200 text-slate-700",
  };
  return <span className={`chip text-xs ${style[role]}`}>{ROLE_LABELS[role]}</span>;
}
