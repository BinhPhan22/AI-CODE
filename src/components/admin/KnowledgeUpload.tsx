"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2, CheckCircle2, AlertCircle, FileText } from "lucide-react";

const ACCEPT = ".pdf,.docx,.doc,.xlsx,.xls,.txt";
const MAX_SIZE = 20 * 1024 * 1024; // 20MB

export default function KnowledgeUpload() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dragging, setDragging] = useState(false);

  async function upload(file: File, description: string) {
    if (file.size > MAX_SIZE) {
      setError("File vượt quá 20MB");
      return;
    }
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("description", description);
      const res = await fetch("/api/admin/knowledge", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Upload thất bại");
      setSuccess(`Đã tạo ${j.document.chunkCount} đoạn từ "${j.document.filename}"`);
      router.refresh();
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get("file") as File;
    const desc = String(fd.get("description") ?? "");
    if (!file || file.size === 0) {
      setError("Chọn file trước đã");
      return;
    }
    await upload(file, desc);
  }

  function onDrop(e: React.DragEvent<HTMLFormElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      upload(file, "");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`card border-2 border-dashed transition ${
        dragging ? "border-brand-500 bg-brand-50" : "border-slate-200"
      }`}
    >
      <div className="text-center py-6">
        <Upload className="w-10 h-10 mx-auto text-slate-400 mb-3" />
        <p className="text-sm text-slate-600 mb-1">
          Kéo thả file vào đây hoặc <label className="text-brand-500 underline cursor-pointer">chọn file<input ref={inputRef} name="file" type="file" accept={ACCEPT} className="hidden" /></label>
        </p>
        <p className="text-xs text-slate-400">PDF, DOCX, XLSX, TXT — tối đa 20MB</p>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-700">Mô tả ngắn (tuỳ chọn)</span>
        <input
          name="description"
          placeholder="VD: Hướng dẫn dinh dưỡng cho người tiểu đường — BS Nguyễn A"
          className="input mt-1"
        />
      </label>

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm">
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
        <button type="submit" disabled={busy} className="btn-primary px-5">
          {busy ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Đang xử lý...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" /> Upload & phân tích
            </>
          )}
        </button>
      </div>
    </form>
  );
}
