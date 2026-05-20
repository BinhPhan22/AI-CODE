"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, KeyRound, Power, Trash2, Save, X } from "lucide-react";
import type { AdminUserPublic, AdminRole } from "@/lib/adminUsers";

export default function UserRowActions({
  user,
  isSelf,
}: {
  user: AdminUserPublic;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPwReset, setShowPwReset] = useState(false);

  async function patch(body: Record<string, unknown>, confirmText?: string) {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Cập nhật thất bại");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function del() {
    if (!confirm(`Xoá tài khoản "${user.username}"? Hành động không thể hoàn tác.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Xoá thất bại");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newPw = String(new FormData(e.currentTarget).get("password") ?? "");
    if (newPw.length < 8) {
      alert("Mật khẩu tối thiểu 8 ký tự");
      return;
    }
    await patch({ password: newPw });
    setShowPwReset(false);
  }

  if (editing) {
    return (
      <EditRow
        user={user}
        isSelf={isSelf}
        onCancel={() => setEditing(false)}
        onSave={(p) => patch(p).then(() => setEditing(false))}
      />
    );
  }

  if (showPwReset) {
    return (
      <form onSubmit={resetPassword} className="inline-flex items-center gap-1 flex-wrap justify-end">
        <input
          name="password"
          type="text"
          minLength={8}
          placeholder="Mật khẩu mới"
          autoComplete="off"
          className="input py-1 text-xs w-36"
          required
        />
        <button type="submit" disabled={busy} className="p-1.5 rounded text-emerald-600 hover:bg-emerald-50" aria-label="Đặt mật khẩu">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        </button>
        <button type="button" onClick={() => setShowPwReset(false)} className="p-1.5 rounded text-slate-400 hover:bg-slate-100" aria-label="Huỷ">
          <X className="w-4 h-4" />
        </button>
      </form>
    );
  }

  return (
    <div className="inline-flex gap-1">
      <IconBtn label="Đổi mật khẩu" onClick={() => setShowPwReset(true)} disabled={busy}>
        <KeyRound className="w-4 h-4" />
      </IconBtn>
      <IconBtn label="Sửa thông tin" onClick={() => setEditing(true)} disabled={busy}>
        <span className="text-sm">✎</span>
      </IconBtn>
      <IconBtn
        label={user.isActive ? "Vô hiệu hoá" : "Kích hoạt"}
        onClick={() =>
          patch(
            { isActive: !user.isActive },
            user.isActive ? `Vô hiệu hoá ${user.username}?` : undefined,
          )
        }
        disabled={busy || isSelf}
        title={isSelf ? "Không thể vô hiệu hoá chính bạn" : undefined}
      >
        <Power className="w-4 h-4" />
      </IconBtn>
      <IconBtn label="Xoá" onClick={del} disabled={busy || isSelf} title={isSelf ? "Không thể xoá chính bạn" : undefined} variant="danger">
        <Trash2 className="w-4 h-4" />
      </IconBtn>
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  disabled,
  children,
  variant = "default",
  title,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  variant?: "default" | "danger";
  title?: string;
}) {
  const cls =
    variant === "danger"
      ? "text-slate-500 hover:bg-rose-50 hover:text-rose-600"
      : "text-slate-500 hover:bg-brand-50 hover:text-brand-700";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title ?? label}
      aria-label={label}
      className={`p-1.5 rounded disabled:opacity-30 disabled:pointer-events-none ${cls}`}
    >
      {children}
    </button>
  );
}

function EditRow({
  user,
  isSelf,
  onSave,
  onCancel,
}: {
  user: AdminUserPublic;
  isSelf: boolean;
  onSave: (p: Record<string, unknown>) => void;
  onCancel: () => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState<AdminRole>(user.role);
  return (
    <div className="inline-flex items-center gap-1 flex-wrap justify-end">
      <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input py-1 text-xs w-32" placeholder="Họ tên" />
      <input value={email} onChange={(e) => setEmail(e.target.value)} className="input py-1 text-xs w-44" placeholder="Email" />
      <select
        value={role}
        onChange={(e) => setRole(e.target.value as AdminRole)}
        disabled={isSelf}
        className="input py-1 text-xs w-32"
      >
        <option value="admin">Quản trị</option>
        <option value="manager">Quản lý</option>
        <option value="super_admin">Super Admin</option>
      </select>
      <button
        onClick={() => onSave({ fullName, email, role })}
        className="p-1.5 rounded text-emerald-600 hover:bg-emerald-50"
        aria-label="Lưu"
      >
        <Save className="w-4 h-4" />
      </button>
      <button onClick={onCancel} className="p-1.5 rounded text-slate-400 hover:bg-slate-100" aria-label="Huỷ">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
