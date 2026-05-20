"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, Loader2, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";

export default function LogoUploader({ currentUrl }: { currentUrl?: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl ?? null);

  async function uploadFile(file: File) {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const fd = new FormData();
      fd.append("logo", file);
      const res = await fetch("/api/admin/logo", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Upload thất bại");
      setSuccess("Cập nhật logo thành công");
      setPreviewUrl(j.url);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) uploadFile(f);
  }

  async function reset() {
    if (!confirm("Đặt lại logo mặc định?")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/logo", { method: "DELETE" });
      if (!res.ok) throw new Error("Lỗi");
      setPreviewUrl(null);
      setSuccess("Đã trở về logo mặc định");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 items-start">
        {/* Preview */}
        <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-center h-32">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Logo hiện tại"
              width={160}
              height={80}
              className="max-h-24 w-auto object-contain"
              unoptimized={previewUrl.endsWith(".svg")}
            />
          ) : (
            <Image src="/logo-icon.svg" alt="Default logo" width={48} height={48} />
          )}
        </div>

        <div>
          <p className="text-sm text-slate-700 mb-3">
            Upload file PNG, JPG, SVG hoặc WebP — tối đa 2MB. Khuyến nghị: kích thước ngang 360×120px hoặc tỉ lệ tương đương để hiển thị đẹp ở header.
          </p>
          <div className="flex flex-wrap gap-2">
            <label className="btn-primary cursor-pointer">
              <Upload className="w-4 h-4" />
              {previewUrl ? "Đổi logo" : "Upload logo"}
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                className="hidden"
                onChange={onFileChange}
                disabled={busy}
              />
            </label>
            {previewUrl && (
              <button
                onClick={reset}
                disabled={busy}
                type="button"
                className="btn-secondary"
              >
                <Trash2 className="w-4 h-4" />
                Dùng logo mặc định
              </button>
            )}
          </div>
          <div className="mt-3 text-sm">
            {busy && (
              <span className="text-slate-500 flex items-center gap-1.5">
                <Loader2 className="w-4 h-4 animate-spin" /> Đang upload...
              </span>
            )}
            {error && (
              <span className="text-rose-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> {error}
              </span>
            )}
            {success && (
              <span className="text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {success}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
