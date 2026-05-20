"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, RotateCcw } from "lucide-react";

const DEFAULTS = {
  primary: "#EC008C",
  primaryDark: "#A8005F",
  primaryLight: "#FDE4F1",
  accent: "#00A6E5",
};

type Colors = typeof DEFAULTS;

export default function BrandColorsEditor({
  currentColors,
}: {
  currentColors?: Partial<Colors>;
}) {
  const router = useRouter();
  const [colors, setColors] = useState<Colors>({ ...DEFAULTS, ...currentColors });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brandColors: colors }),
      });
      if (!res.ok) throw new Error("Lưu thất bại");
      setMsg("Đã lưu. Lưu ý: brand colors hiện đang được apply qua CSS variables — cần build lại Tailwind nếu thay đổi sâu hơn.");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <p className="text-sm text-slate-600 mb-4">
        Hệ thống màu hiện tại — magenta + blue theo logo. Bạn có thể thay đổi nếu rebrand.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ColorPicker
          label="Primary"
          hint="Màu chính (button, link)"
          value={colors.primary}
          onChange={(v) => setColors({ ...colors, primary: v })}
        />
        <ColorPicker
          label="Primary Dark"
          hint="Hover, footer..."
          value={colors.primaryDark}
          onChange={(v) => setColors({ ...colors, primaryDark: v })}
        />
        <ColorPicker
          label="Primary Light"
          hint="Background nhạt"
          value={colors.primaryLight}
          onChange={(v) => setColors({ ...colors, primaryLight: v })}
        />
        <ColorPicker
          label="Accent"
          hint="Màu phụ (tagline...)"
          value={colors.accent}
          onChange={(v) => setColors({ ...colors, accent: v })}
        />
      </div>

      <div className="flex items-center gap-3 mt-5">
        <button onClick={save} disabled={busy} className="btn-primary">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Lưu màu
        </button>
        <button
          onClick={() => setColors(DEFAULTS)}
          type="button"
          className="btn-secondary"
        >
          <RotateCcw className="w-4 h-4" />
          Reset mặc định
        </button>
        {msg && <span className="text-sm text-slate-600">{msg}</span>}
      </div>
    </div>
  );
}

function ColorPicker({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="text-xs text-slate-500 mb-2">{hint}</div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-10 rounded border border-slate-200 cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input font-mono text-sm flex-1"
        />
      </div>
    </div>
  );
}
