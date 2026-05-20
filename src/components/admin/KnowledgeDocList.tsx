"use client";

import { FileText, FileSpreadsheet, FileImage, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { KbDocument } from "@/lib/knowledgeBase";

const ICONS = {
  pdf: FileImage,
  docx: FileText,
  xlsx: FileSpreadsheet,
  txt: FileText,
} as const;

export default function KnowledgeDocList({ docs }: { docs: KbDocument[] }) {
  return (
    <div className="card">
      <table className="w-full text-sm">
        <thead className="text-left text-slate-500 border-b border-slate-100">
          <tr>
            <th className="py-2 font-medium">File</th>
            <th className="py-2 font-medium">Loại</th>
            <th className="py-2 font-medium">Số đoạn</th>
            <th className="py-2 font-medium">Ký tự</th>
            <th className="py-2 font-medium">Upload lúc</th>
            <th className="py-2 font-medium text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {docs.map((d) => {
            const Icon = ICONS[d.fileType] ?? FileText;
            return (
              <tr key={d.id} className="border-b border-slate-50 last:border-0">
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-slate-400" />
                    <div>
                      <div className="font-medium text-slate-900">{d.filename}</div>
                      {d.description && <div className="text-xs text-slate-500 line-clamp-1">{d.description}</div>}
                    </div>
                  </div>
                </td>
                <td className="py-3 text-xs uppercase font-mono text-slate-600">{d.fileType}</td>
                <td className="py-3">{d.chunkCount}</td>
                <td className="py-3 text-slate-500">{d.totalChars.toLocaleString("vi-VN")}</td>
                <td className="py-3 text-xs text-slate-500">
                  {new Date(d.uploadedAt).toLocaleString("vi-VN")}
                </td>
                <td className="py-3 text-right">
                  <DeleteBtn docId={d.id} filename={d.filename} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function DeleteBtn({ docId, filename }: { docId: string; filename: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function del() {
    if (!confirm(`Xoá tài liệu "${filename}"? Toàn bộ ${docId} chunk sẽ bị xoá khỏi index.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/knowledge/${docId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Xoá thất bại");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
      setBusy(false);
    }
  }
  return (
    <button
      onClick={del}
      disabled={busy}
      className="p-2 rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-600"
      aria-label="Xoá"
    >
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
    </button>
  );
}
