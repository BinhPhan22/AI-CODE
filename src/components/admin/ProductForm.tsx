"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import type { MockProduct } from "@/data/mockProducts";
import type { Supplier } from "@/data/mockSuppliers";

export default function ProductForm({
  initial,
  mode,
  suppliers,
}: {
  initial?: MockProduct;
  mode: "create" | "edit";
  suppliers: Supplier[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = mode === "edit";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const data = {
      slug: String(fd.get("slug")).trim(),
      name: String(fd.get("name")).trim(),
      shortDesc: String(fd.get("shortDesc")).trim(),
      description: String(fd.get("description")).trim(),
      ingredients: String(fd.get("ingredients")).trim(),
      usage: String(fd.get("usage")).trim(),
      warnings: String(fd.get("warnings")).trim(),
      aiSummary: String(fd.get("aiSummary")).trim(),
      priceVnd: Number(fd.get("priceVnd")),
      compareAtVnd: fd.get("compareAtVnd") ? Number(fd.get("compareAtVnd")) : undefined,
      costVnd: fd.get("costVnd") ? Number(fd.get("costVnd")) : undefined,
      thumbnail: String(fd.get("thumbnail")).trim(),
      images: String(fd.get("images"))
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      category: String(fd.get("category")).trim(),
      brand: String(fd.get("brand")).trim(),
      supplierId: String(fd.get("supplierId") ?? "") || undefined,
      tags: String(fd.get("tags"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      rating: Number(fd.get("rating") || 4.5),
      reviewCount: Number(fd.get("reviewCount") || 0),
    };
    try {
      const url = isEdit ? `/api/admin/products/${initial!.slug}` : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Lưu thất bại");
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="card">
        <h2 className="font-semibold text-slate-900 mb-4">Thông tin cơ bản</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field name="slug" label="Slug (URL)" required defaultValue={initial?.slug} disabled={isEdit} placeholder="vitamin-c-1000mg" />
          <Field name="name" label="Tên sản phẩm" required defaultValue={initial?.name} />
          <Field name="brand" label="Thương hiệu" required defaultValue={initial?.brand} />
          <Field name="category" label="Danh mục" required defaultValue={initial?.category} placeholder="Vitamin & Khoáng" />
          <Field name="priceVnd" label="Giá bán (VND)" type="number" required defaultValue={String(initial?.priceVnd ?? "")} />
          <Field name="compareAtVnd" label="Giá gốc (gạch ngang)" type="number" defaultValue={String(initial?.compareAtVnd ?? "")} />
          <Field
            name="costVnd"
            label="Giá nhập / vốn (VND)"
            type="number"
            defaultValue={String(initial?.costVnd ?? "")}
            hint="Admin-only — dùng tính lợi nhuận trong báo cáo. Không hiện trên website."
          />
          <Field name="rating" label="Đánh giá (0-5)" type="number" step="0.1" defaultValue={String(initial?.rating ?? "4.5")} />
          <Field name="reviewCount" label="Số lượt đánh giá" type="number" defaultValue={String(initial?.reviewCount ?? "0")} />
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Nhà cung cấp</span>
            <select name="supplierId" defaultValue={initial?.supplierId ?? ""} className="input mt-1">
              <option value="">— Chưa gán —</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName ?? s.name}
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-500 mt-1 block">
              Admin-only — không hiển thị trên website. Dùng để tổng hợp doanh thu theo NCC.
            </span>
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 mt-4">
          <Field name="shortDesc" label="Mô tả ngắn" required defaultValue={initial?.shortDesc} placeholder="1 dòng tóm tắt" />
          <Field
            name="tags"
            label="Tags (phân tách bằng dấu phẩy)"
            defaultValue={initial?.tags.join(", ")}
            placeholder="đề kháng, vitamin C, miễn dịch"
            hint="Dùng cho RAG search — càng đa dạng càng tốt: triệu chứng, đối tượng, lợi ích."
          />
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-900 mb-4">Hình ảnh</h2>
        <div className="space-y-4">
          <Field name="thumbnail" label="URL ảnh chính (thumbnail)" required defaultValue={initial?.thumbnail} placeholder="https://..." />
          <Textarea
            name="images"
            label="URL các ảnh khác (mỗi dòng 1 URL)"
            rows={4}
            defaultValue={(initial?.images ?? []).join("\n")}
          />
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-slate-900 mb-4">Mô tả chi tiết</h2>
        <div className="space-y-4">
          <Textarea name="description" label="Mô tả đầy đủ" rows={4} defaultValue={initial?.description} />
          <Textarea name="ingredients" label="Thành phần" rows={3} defaultValue={initial?.ingredients} />
          <Textarea name="usage" label="Hướng dẫn sử dụng" rows={3} defaultValue={initial?.usage} />
          <Textarea name="warnings" label="Cảnh báo & Lưu ý" rows={3} defaultValue={initial?.warnings} />
          <Textarea
            name="aiSummary"
            label="Nhận xét AI (về sản phẩm)"
            rows={3}
            defaultValue={initial?.aiSummary}
            hint="Sẽ hiển thị trong trang chi tiết và được AI dùng để gợi ý."
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex gap-2 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="btn-primary px-6 py-3">
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Đang lưu...
            </>
          ) : isEdit ? (
            "Cập nhật"
          ) : (
            "Tạo sản phẩm"
          )}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="btn-secondary px-6 py-3"
        >
          Huỷ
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
  defaultValue,
  placeholder,
  disabled = false,
  step,
  hint,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  step?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      <input
        name={name}
        type={type}
        step={step}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        disabled={disabled}
        className="input mt-1 disabled:bg-slate-100"
      />
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}

function Textarea({
  name,
  label,
  rows = 3,
  defaultValue,
  hint,
}: {
  name: string;
  label: string;
  rows?: number;
  defaultValue?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="input mt-1 font-mono text-sm"
      />
      {hint && <span className="text-xs text-slate-500 mt-1 block">{hint}</span>}
    </label>
  );
}
