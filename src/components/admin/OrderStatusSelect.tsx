"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const OPTIONS = [
  { value: "pending_payment", label: "Chờ thanh toán" },
  { value: "pending_confirmation", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "shipping", label: "Đang giao" },
  { value: "delivered", label: "Đã giao" },
  { value: "cancelled", label: "Đã huỷ" },
];

export default function OrderStatusSelect({
  orderNumber,
  currentStatus,
}: {
  orderNumber: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(currentStatus);
  const [busy, setBusy] = useState(false);

  async function save(newValue: string) {
    setBusy(true);
    setValue(newValue);
    try {
      const res = await fetch(`/api/admin/orders/${orderNumber}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newValue }),
      });
      if (!res.ok) throw new Error("Update thất bại");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
      setValue(currentStatus);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        onChange={(e) => save(e.target.value)}
        disabled={busy}
        className="input"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {busy && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
    </div>
  );
}
