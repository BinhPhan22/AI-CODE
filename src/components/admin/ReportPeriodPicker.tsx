"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Calendar } from "lucide-react";

const PRESETS: { value: string; label: string }[] = [
  { value: "today", label: "Hôm nay" },
  { value: "yesterday", label: "Hôm qua" },
  { value: "week", label: "7 ngày qua" },
  { value: "month", label: "Tháng này" },
  { value: "year", label: "Năm nay" },
  { value: "all", label: "Tất cả" },
];

export default function ReportPeriodPicker({
  current,
  from,
  to,
}: {
  current: string;
  from?: string;
  to?: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [showCustom, setShowCustom] = useState(current === "custom");

  function go(period: string) {
    const params = new URLSearchParams(sp.toString());
    params.set("period", period);
    if (period !== "custom") {
      params.delete("from");
      params.delete("to");
    }
    router.push(`/admin/reports?${params.toString()}`);
  }

  function applyCustom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    params.set("period", "custom");
    params.set("from", String(fd.get("from") ?? ""));
    params.set("to", String(fd.get("to") ?? ""));
    router.push(`/admin/reports?${params.toString()}`);
  }

  return (
    <div className="card mb-6">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            onClick={() => go(p.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              current === p.value
                ? "bg-brand-500 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
            }`}
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setShowCustom((s) => !s)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium inline-flex items-center gap-1 transition ${
            current === "custom"
              ? "bg-brand-500 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /> Tuỳ chọn
        </button>
      </div>

      {showCustom && (
        <form onSubmit={applyCustom} className="flex flex-wrap items-end gap-2 pt-3 border-t border-slate-100">
          <label className="block">
            <span className="text-xs text-slate-500">Từ ngày</span>
            <input type="date" name="from" defaultValue={from} required className="input py-1.5 text-sm" />
          </label>
          <label className="block">
            <span className="text-xs text-slate-500">Đến ngày</span>
            <input type="date" name="to" defaultValue={to} required className="input py-1.5 text-sm" />
          </label>
          <button type="submit" className="btn-primary py-1.5 text-sm">Áp dụng</button>
        </form>
      )}
    </div>
  );
}
