"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

type Status = "idle" | "submitting" | "ok" | "error";

const SUBJECTS = [
  "Hỏi về sản phẩm",
  "Hỗ trợ đơn hàng",
  "Đổi/trả hàng",
  "Hợp tác kinh doanh",
  "Báo lỗi website",
  "Khác",
];

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Gửi không thành công.");
      }
      setStatus("ok");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Có lỗi xảy ra.");
    }
  }

  if (status === "ok") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 flex gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-emerald-900">Cảm ơn bạn!</h3>
          <p className="text-sm text-emerald-800 mt-1">
            Chúng tôi đã nhận được tin nhắn và sẽ phản hồi trong vòng 24h làm việc qua email của bạn.
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="text-sm text-emerald-700 hover:underline mt-3"
          >
            Gửi tin nhắn khác
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field name="name" label="Họ và tên" required />
        <Field name="email" label="Email" type="email" required />
        <Field name="phone" label="Số điện thoại" type="tel" />
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Chủ đề</span>
          <select name="subject" required className="input mt-1">
            <option value="">Chọn chủ đề</option>
            {SUBJECTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">Nội dung</span>
        <textarea
          name="message"
          required
          rows={5}
          placeholder="Bạn cần chúng tôi hỗ trợ gì?"
          className="input mt-1"
        />
      </label>

      <label className="flex items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" required className="mt-0.5 rounded text-brand-500 focus:ring-brand-500" />
        <span>
          Tôi đồng ý với{" "}
          <a href="/policy/privacy" className="text-brand-700 underline">
            Chính sách bảo mật
          </a>{" "}
          của ViHealth.vn.
        </span>
      </label>

      {status === "error" && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 flex gap-2 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {errorMsg}
        </div>
      )}

      <button type="submit" disabled={status === "submitting"} className="btn-primary px-6 py-3">
        {status === "submitting" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Đang gửi...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Gửi tin nhắn
          </>
        )}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      <input name={name} type={type} required={required} className="input mt-1" />
    </label>
  );
}
