"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import type { HealthProfile } from "@/lib/customerStore";

const GOALS = [
  { value: "weight_loss", label: "Giảm cân" },
  { value: "weight_gain", label: "Tăng cân" },
  { value: "muscle_gain", label: "Tăng cơ" },
  { value: "better_sleep", label: "Ngủ ngon" },
  { value: "energy_boost", label: "Tăng năng lượng" },
  { value: "immune_support", label: "Tăng đề kháng" },
  { value: "gut_health", label: "Tiêu hoá" },
  { value: "heart_health", label: "Tim mạch" },
  { value: "brain_health", label: "Trí não" },
  { value: "skin_health", label: "Đẹp da" },
];

export default function HealthProfileEditor({ initial }: { initial?: HealthProfile }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [goals, setGoals] = useState<string[]>(initial?.goals ?? []);

  function toggleGoal(v: string) {
    setGoals((g) => (g.includes(v) ? g.filter((x) => x !== v) : [...g, v]));
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const fd = new FormData(e.currentTarget);
    const healthProfile: HealthProfile = {
      dateOfBirth: String(fd.get("dateOfBirth") ?? "") || undefined,
      gender: (String(fd.get("gender") ?? "") || undefined) as HealthProfile["gender"],
      heightCm: fd.get("heightCm") ? Number(fd.get("heightCm")) : undefined,
      weightKg: fd.get("weightKg") ? Number(fd.get("weightKg")) : undefined,
      goals: goals.length > 0 ? goals : undefined,
      allergies: String(fd.get("allergies") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      conditions: String(fd.get("conditions") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      medications: String(fd.get("medications") ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      diet: String(fd.get("diet") ?? "") || undefined,
      notes: String(fd.get("notes") ?? "") || undefined,
    };
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ healthProfile }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Lỗi");
      setMsg("Đã lưu hồ sơ sức khoẻ");
      router.refresh();
      setTimeout(() => setMsg(""), 2500);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <label className="block">
          <span className="text-xs text-slate-500">Ngày sinh</span>
          <input
            name="dateOfBirth"
            type="date"
            defaultValue={initial?.dateOfBirth ?? ""}
            className="input mt-1 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs text-slate-500">Giới tính</span>
          <select name="gender" defaultValue={initial?.gender ?? ""} className="input mt-1 py-1.5 text-sm">
            <option value="">—</option>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
            <option value="other">Khác</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-slate-500">Chiều cao (cm)</span>
          <input
            name="heightCm"
            type="number"
            min="0"
            placeholder="170"
            defaultValue={initial?.heightCm ?? ""}
            className="input mt-1 py-1.5 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs text-slate-500">Cân nặng (kg)</span>
          <input
            name="weightKg"
            type="number"
            step="0.1"
            min="0"
            placeholder="65"
            defaultValue={initial?.weightKg ?? ""}
            className="input mt-1 py-1.5 text-sm"
          />
        </label>
      </div>

      <div>
        <span className="text-sm font-medium text-slate-700">Mục tiêu</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => toggleGoal(g.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                goals.includes(g.value)
                  ? "bg-brand-500 text-white border-brand-500"
                  : "bg-white text-slate-700 border-slate-200 hover:border-brand-300"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Dị ứng (phân tách bằng dấu phẩy)</span>
          <input
            name="allergies"
            defaultValue={(initial?.allergies ?? []).join(", ")}
            placeholder="đậu phộng, hải sản"
            className="input mt-1"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Bệnh nền</span>
          <input
            name="conditions"
            defaultValue={(initial?.conditions ?? []).join(", ")}
            placeholder="tiểu đường, cao huyết áp"
            className="input mt-1"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Thuốc đang dùng</span>
          <input
            name="medications"
            defaultValue={(initial?.medications ?? []).join(", ")}
            placeholder="metformin, aspirin"
            className="input mt-1"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Chế độ ăn</span>
          <input
            name="diet"
            defaultValue={initial?.diet ?? ""}
            placeholder="chay, keto, low-carb..."
            className="input mt-1"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Ghi chú khác</span>
        <textarea
          name="notes"
          rows={2}
          defaultValue={initial?.notes ?? ""}
          placeholder="Thông tin khác bạn muốn AI biết..."
          className="input mt-1"
        />
      </label>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Lưu hồ sơ sức khoẻ
        </button>
        {msg && <span className="text-sm text-emerald-700">{msg}</span>}
      </div>
    </form>
  );
}
