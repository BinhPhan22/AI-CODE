"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, User as UserIcon, Phone, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react";

type Mode = "login" | "signup";

export default function CustomerAuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const payload =
      mode === "login"
        ? {
            email: String(fd.get("email") ?? "").trim(),
            password: String(fd.get("password") ?? ""),
          }
        : {
            email: String(fd.get("email") ?? "").trim(),
            fullName: String(fd.get("fullName") ?? "").trim(),
            phone: String(fd.get("phone") ?? "").trim(),
            password: String(fd.get("password") ?? ""),
          };
    try {
      const res = await fetch(`/api/account/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Thao tác thất bại");
      router.push("/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      {mode === "signup" && (
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Họ và tên</span>
          <div className="relative mt-1">
            <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              name="fullName"
              required
              autoComplete="name"
              placeholder="Nguyễn Văn A"
              className="input pl-9"
            />
          </div>
        </label>
      )}

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Email</span>
        <div className="relative mt-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="ban@example.com"
            className="input pl-9"
          />
        </div>
      </label>

      {mode === "signup" && (
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Số điện thoại</span>
          <div className="relative mt-1">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="0901234567"
              className="input pl-9"
            />
          </div>
        </label>
      )}

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Mật khẩu</span>
        <div className="relative mt-1">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            name="password"
            type={showPw ? "text" : "password"}
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "Tối thiểu 8 ký tự" : "••••••••"}
            className="input pl-9 pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            aria-label={showPw ? "Ẩn" : "Hiện"}
          >
            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </label>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 flex gap-2 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {mode === "signup" && (
        <p className="text-xs text-slate-500">
          Bằng cách đăng ký, bạn đồng ý với{" "}
          <a href="/policy/terms" className="text-brand-500 underline">Điều khoản</a> &amp;{" "}
          <a href="/policy/privacy" className="text-brand-500 underline">Bảo mật</a>.
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
        {busy ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />{" "}
            {mode === "login" ? "Đang đăng nhập..." : "Đang tạo tài khoản..."}
          </>
        ) : mode === "login" ? (
          "Đăng nhập"
        ) : (
          "Tạo tài khoản"
        )}
      </button>
    </form>
  );
}
