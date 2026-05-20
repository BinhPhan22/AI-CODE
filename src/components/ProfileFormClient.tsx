"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, KeyRound } from "lucide-react";

export default function ProfileFormClient({
  initialFullName,
  email,
  initialPhone,
}: {
  initialFullName: string;
  email: string;
  initialPhone?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [showChangePw, setShowChangePw] = useState(false);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: String(fd.get("fullName") ?? "").trim(),
          phone: String(fd.get("phone") ?? "").trim(),
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Lưu thất bại");
      setMsg("Đã lưu");
      router.refresh();
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function changePw(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    if (password.length < 8) {
      alert("Mật khẩu tối thiểu 8 ký tự");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Lỗi");
      setMsg("Đã đổi mật khẩu");
      setShowChangePw(false);
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Họ và tên</span>
          <input name="fullName" required defaultValue={initialFullName} className="input mt-1" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Email</span>
          <input value={email} disabled className="input mt-1 bg-slate-50" />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Số điện thoại</span>
          <input name="phone" type="tel" defaultValue={initialPhone ?? ""} className="input mt-1" />
        </label>
        <div className="md:col-span-2 flex items-center gap-3 mt-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Lưu hồ sơ
          </button>
          <button
            type="button"
            onClick={() => setShowChangePw(!showChangePw)}
            className="btn-secondary"
          >
            <KeyRound className="w-4 h-4" /> Đổi mật khẩu
          </button>
          {msg && <span className="text-sm text-emerald-700">{msg}</span>}
        </div>
      </form>

      {showChangePw && (
        <form onSubmit={changePw} className="mt-4 pt-4 border-t border-slate-100 flex items-end gap-2">
          <label className="flex-1">
            <span className="text-sm font-medium text-slate-700">Mật khẩu mới</span>
            <input
              name="password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              placeholder="Tối thiểu 8 ký tự"
              className="input mt-1"
            />
          </label>
          <button type="submit" disabled={busy} className="btn-primary">
            Lưu
          </button>
          <button type="button" onClick={() => setShowChangePw(false)} className="btn-ghost">
            Huỷ
          </button>
        </form>
      )}
    </>
  );
}
