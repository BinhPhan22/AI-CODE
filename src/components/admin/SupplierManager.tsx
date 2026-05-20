"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Save,
  Trash2,
  Loader2,
  Pencil,
  X,
  AlertCircle,
} from "lucide-react";
import type { Supplier } from "@/data/mockSuppliers";

type DraftSupplier = Partial<Supplier> & { name: string };

export default function SupplierManager({
  initialSuppliers,
  productCounts,
  unassignedCount,
}: {
  initialSuppliers: Supplier[];
  productCounts: Record<string, number>;
  unassignedCount: number;
}) {
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(draft: DraftSupplier, mode: "create" | "edit") {
    setBusy(true);
    setError("");
    try {
      const url = mode === "create" ? "/api/admin/suppliers" : `/api/admin/suppliers/${draft.id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Lưu thất bại");
      setShowAdd(false);
      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function del(s: Supplier) {
    const used = productCounts[s.id] ?? 0;
    if (used > 0) {
      if (!confirm(`Nhà cung cấp "${s.name}" đang được gán cho ${used} sản phẩm. Xoá vẫn? Các sản phẩm sẽ trở về trạng thái "Chưa gán".`)) return;
    } else {
      if (!confirm(`Xoá nhà cung cấp "${s.name}"?`)) return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/suppliers/${s.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Xoá thất bại");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {/* Add new */}
      {showAdd ? (
        <SupplierFormRow
          onSave={(d) => save(d, "create")}
          onCancel={() => setShowAdd(false)}
          busy={busy}
        />
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="btn-primary mb-4"
        >
          <Plus className="w-4 h-4" /> Thêm nhà cung cấp
        </button>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 flex gap-2 text-sm text-rose-800 mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      {/* Banner sản phẩm chưa gán supplier */}
      {unassignedCount > 0 && (
        <div className="card mb-4 bg-amber-50 border-amber-200 text-sm text-amber-900">
          <strong>⚠️ {unassignedCount} sản phẩm chưa gán nhà cung cấp.</strong> Vào{" "}
          <a href="/admin/products" className="underline">danh sách sản phẩm</a> để gán — sẽ giúp báo cáo doanh thu theo NCC chính xác hơn.
        </div>
      )}

      {/* List */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500 border-b border-slate-100">
            <tr>
              <th className="py-2 font-medium">Tên</th>
              <th className="py-2 font-medium">Liên hệ</th>
              <th className="py-2 font-medium">MST</th>
              <th className="py-2 font-medium text-center">Sản phẩm</th>
              <th className="py-2 font-medium">Trạng thái</th>
              <th className="py-2 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {initialSuppliers.map((s) =>
              editingId === s.id ? (
                <SupplierEditRow
                  key={s.id}
                  initial={s}
                  onSave={(d) => save({ ...d, id: s.id }, "edit")}
                  onCancel={() => setEditingId(null)}
                  busy={busy}
                />
              ) : (
                <tr key={s.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3">
                    <div className="font-medium text-slate-900">{s.name}</div>
                    {s.notes && (
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{s.notes}</div>
                    )}
                  </td>
                  <td className="py-3 text-xs text-slate-600">
                    {s.contactName && <div>{s.contactName}</div>}
                    {s.phone && <div className="font-mono">{s.phone}</div>}
                    {s.email && <div className="text-brand-500">{s.email}</div>}
                  </td>
                  <td className="py-3 text-xs font-mono text-slate-600">{s.taxCode ?? "—"}</td>
                  <td className="py-3 text-center">
                    <span className="chip bg-brand-100 text-brand-800 text-xs">
                      {productCounts[s.id] ?? 0}
                    </span>
                  </td>
                  <td className="py-3">
                    {s.isActive ? (
                      <span className="chip bg-emerald-100 text-emerald-700 text-xs">Đang hợp tác</span>
                    ) : (
                      <span className="chip bg-slate-100 text-slate-500 text-xs">Đã ngưng</span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        onClick={() => setEditingId(s.id)}
                        className="p-1.5 rounded text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                        aria-label="Sửa"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => del(s)}
                        disabled={busy}
                        className="p-1.5 rounded text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Xoá"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ),
            )}
            {initialSuppliers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-sm">
                  Chưa có nhà cung cấp nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function SupplierFormRow({
  onSave,
  onCancel,
  busy,
}: {
  onSave: (s: DraftSupplier) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        onSave({
          name: String(fd.get("name") ?? "").trim(),
          shortName: String(fd.get("shortName") ?? "").trim() || undefined,
          taxCode: String(fd.get("taxCode") ?? "").trim() || undefined,
          contactName: String(fd.get("contactName") ?? "").trim() || undefined,
          email: String(fd.get("email") ?? "").trim() || undefined,
          phone: String(fd.get("phone") ?? "").trim() || undefined,
          address: String(fd.get("address") ?? "").trim() || undefined,
          notes: String(fd.get("notes") ?? "").trim() || undefined,
          isActive: true,
        });
      }}
      className="card mb-4"
    >
      <h3 className="font-semibold text-slate-900 mb-3">Thêm nhà cung cấp</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field name="name" label="Tên đầy đủ" required placeholder="Công Ty TNHH Dược Phẩm A" />
        <Field name="shortName" label="Tên gọi ngắn" placeholder="Dược Phẩm A" />
        <Field name="taxCode" label="Mã số thuế" placeholder="0301234567" />
        <Field name="contactName" label="Người liên hệ" />
        <Field name="phone" label="Số điện thoại" />
        <Field name="email" label="Email" type="email" />
        <Field name="address" label="Địa chỉ" />
      </div>
      <Field name="notes" label="Ghi chú" textarea />
      <div className="flex gap-2 mt-4">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Lưu
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary">
          <X className="w-4 h-4" /> Huỷ
        </button>
      </div>
    </form>
  );
}

function SupplierEditRow({
  initial,
  onSave,
  onCancel,
  busy,
}: {
  initial: Supplier;
  onSave: (s: DraftSupplier) => void;
  onCancel: () => void;
  busy: boolean;
}) {
  return (
    <tr className="bg-brand-50/30">
      <td colSpan={6} className="p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            onSave({
              name: String(fd.get("name") ?? "").trim(),
              shortName: String(fd.get("shortName") ?? "").trim() || undefined,
              taxCode: String(fd.get("taxCode") ?? "").trim() || undefined,
              contactName: String(fd.get("contactName") ?? "").trim() || undefined,
              email: String(fd.get("email") ?? "").trim() || undefined,
              phone: String(fd.get("phone") ?? "").trim() || undefined,
              address: String(fd.get("address") ?? "").trim() || undefined,
              notes: String(fd.get("notes") ?? "").trim() || undefined,
              isActive: fd.get("isActive") === "on",
            });
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field name="name" label="Tên đầy đủ" required defaultValue={initial.name} />
            <Field name="shortName" label="Tên gọi ngắn" defaultValue={initial.shortName} />
            <Field name="taxCode" label="MST" defaultValue={initial.taxCode} />
            <Field name="contactName" label="Người liên hệ" defaultValue={initial.contactName} />
            <Field name="phone" label="SĐT" defaultValue={initial.phone} />
            <Field name="email" label="Email" defaultValue={initial.email} />
            <Field name="address" label="Địa chỉ" defaultValue={initial.address} />
          </div>
          <Field name="notes" label="Ghi chú" textarea defaultValue={initial.notes} />
          <label className="inline-flex items-center gap-2 mt-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked={initial.isActive} />
            Đang hợp tác
          </label>
          <div className="flex gap-2 mt-3">
            <button type="submit" disabled={busy} className="btn-primary">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Lưu
            </button>
            <button type="button" onClick={onCancel} className="btn-secondary">
              <X className="w-4 h-4" /> Huỷ
            </button>
          </div>
        </form>
      </td>
    </tr>
  );
}

function Field({
  name,
  label,
  required,
  defaultValue,
  placeholder,
  type = "text",
  textarea,
}: {
  name: string;
  label: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  type?: string;
  textarea?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {textarea ? (
        <textarea
          name={name}
          rows={2}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="input mt-1"
        />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="input mt-1"
        />
      )}
    </label>
  );
}
