"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function UserCreateForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPw, setShowPw] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    const fd = new FormData(e.currentTarget);
    const payload = {
      username: String(fd.get("username") ?? "").trim().toLowerCase(),
      email: String(fd.get("email") ?? "").trim(),
      fullName: String(fd.get("fullName") ?? "").trim(),
      password: String(fd.get("password") ?? ""),
      role: String(fd.get("role") ?? "admin"),
    };
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Tạo thất bại");
      setSuccess(`Đã tạo tài khoản ${payload.username} (${payload.role})`);
      (e.target as HTMLFormElement).reset();
      router.refresh();
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <Field name="username" label="Username" required placeholder="vd: tranthuhA" autoComplete="off" hint="a-z, 0-9, dấu . _ - (3-32 ký tự)" />
        <Field name="email" label="Email" type="email" required placeholder="staff@vihealth.vn" autoComplete="off" />
        <Field name="fullName" label="Họ và tên" required placeholder="Trần Thu Hà" autoComplete="off" />
        <PasswordField show={showPw} setShow={setShowPw} />
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Vai trò</span>
          <select name="role" defaultValue="admin" className="input mt-1">
            <option value="admin">Quản trị (admin)</option>
            <option value="manager">Quản lý (manager)</option>
            <option value="super_admin">Super Admin</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 flex gap-2 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}
      {success && (
        <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 flex gap-2 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          {success}
        </div>
      )}

      <div className="mt-4">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Đang tạo...
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" /> Tạo tài khoản
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = false,
  placeholder,
  hint,
  autoComplete,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="input mt-1"
      />
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}

function PasswordField({ show, setShow }: { show: boolean; setShow: (b: boolean) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        Mật khẩu <span className="text-rose-500">*</span>
      </span>
      <div className="relative mt-1">
        <input
          name="password"
          type={show ? "text" : "password"}
          required
          minLength={8}
          autoComplete="new-password"
          className="input pr-10"
          placeholder="Tối thiểu 8 ký tự"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          aria-label={show ? "Ẩn" : "Hiện"}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <span className="text-xs text-slate-500 mt-1 block">Tối thiểu 8 ký tự. Người dùng có thể đổi sau.</span>
    </label>
  );
}
