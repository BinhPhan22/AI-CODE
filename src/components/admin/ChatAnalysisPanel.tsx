"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import type { ChatAnalysis } from "@/lib/chatHistory";

export default function ChatAnalysisPanel({
  sessionId,
  initialAnalysis,
}: {
  sessionId: string;
  initialAnalysis?: ChatAnalysis;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const analysis = initialAnalysis;

  async function analyze(force = false) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/chats/${sessionId}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Phân tích thất bại");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setBusy(false);
    }
  }

  if (!analysis) {
    return (
      <section className="card border-dashed border-brand-300 bg-gradient-to-br from-brand-50 to-accent-50">
        <div className="text-center py-2">
          <Sparkles className="w-8 h-8 mx-auto text-brand-500 mb-2" />
          <h3 className="font-semibold text-slate-900 mb-1">Phân tích bằng AI</h3>
          <p className="text-sm text-slate-600 mb-4">
            Tóm tắt nội dung, nhận diện triệu chứng/mục tiêu của khách, và gợi ý sản phẩm upsell + hành động marketing.
          </p>
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 flex gap-2 text-xs text-rose-800 text-left mb-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
            </div>
          )}
          <button
            onClick={() => analyze(false)}
            disabled={busy}
            className="btn-primary w-full"
          >
            {busy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Đang phân tích...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Bắt đầu phân tích
              </>
            )}
          </button>
          <p className="text-[10px] text-slate-500 mt-2">
            Dùng Claude Haiku — rẻ và đủ tốt cho task này
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" /> Tóm tắt
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {analysis.model} · {new Date(analysis.generatedAt).toLocaleString("vi-VN")}
            {analysis.tokensUsed ? ` · ${analysis.tokensUsed} tokens` : ""}
          </p>
        </div>
        <button
          onClick={() => analyze(true)}
          disabled={busy}
          className="text-xs text-slate-500 hover:text-brand-500 inline-flex items-center gap-1"
          title="Chạy lại phân tích"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
        </button>
      </div>
      <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
      {error && (
        <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2 flex gap-2 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {error}
        </div>
      )}
    </section>
  );
}
