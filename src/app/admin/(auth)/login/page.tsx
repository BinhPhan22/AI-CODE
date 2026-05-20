"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lock, User as UserIcon, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bootstrapMsg, setBootstrapMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setBootstrapMsg("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: String(fd.get("username") ?? "").trim(),
          password: String(fd.get("password") ?? ""),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Đăng nhập thất bại");
      if (j.bootstrapped) {
        setBootstrapMsg(
          "Đã tự động tạo tài khoản admin đầu tiên. Chuyển đến trang quản lý user...",
        );
        setTimeout(() => {
          router.push("/admin/users");
          router.refresh();
        }, 1800);
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Image src="/logo-icon.svg" alt="" width={48} height={48} className="mx-auto" />
          <h1 className="text-2xl font-bold text-slate-900 mt-3">Đăng nhập Admin</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý sản phẩm, đơn hàng và nội dung ViHealth.vn
          </p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Username</span>
            <div className="relative mt-1">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                name="username"
                required
                autoComplete="username"
                placeholder="admin"
                className="input pl-9"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Mật khẩu</span>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="input pl-9"
                placeholder="••••••••"
              />
            </div>
          </label>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 flex gap-2 text-sm text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </div>
          )}
          {bootstrapMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 flex gap-2 text-sm text-emerald-800">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              {bootstrapMsg}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Đang đăng nhập...
              </>
            ) : (
              "Đăng nhập"
            )}
          </button>
        </form>

        <div className="mt-4 text-xs text-slate-500 text-center space-y-1">
          <p>
            <strong>Lần đầu đăng nhập?</strong> Username <code className="bg-slate-100 px-1.5 py-0.5 rounded">admin</code> + mật khẩu từ biến <code className="bg-slate-100 px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> trong <code className="bg-slate-100 px-1.5 py-0.5 rounded">.env.local</code>.
          </p>
          <p>Hệ thống sẽ tự tạo tài khoản super admin đầu tiên.</p>
        </div>
      </div>
    </div>
  );
}
