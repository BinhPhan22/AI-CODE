import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronLeft,
  Sparkles,
  User as UserIcon,
  Tag,
  Target,
  Activity,
  Heart,
  Lightbulb,
  Trash2,
} from "lucide-react";
import { getSession } from "@/lib/chatHistory";
import { formatVnd } from "@/lib/utils";
import { mockProducts } from "@/data/mockProducts";
import ChatAnalysisPanel from "@/components/admin/ChatAnalysisPanel";
import AdminDeleteButton from "@/components/admin/AdminDeleteButton";

export const dynamic = "force-dynamic";

const SENTIMENT_LABEL: Record<string, { label: string; color: string }> = {
  positive: { label: "Tích cực", color: "bg-emerald-100 text-emerald-800" },
  neutral: { label: "Bình thường", color: "bg-slate-100 text-slate-700" },
  concerned: { label: "Lo lắng", color: "bg-amber-100 text-amber-800" },
  frustrated: { label: "Bực bội", color: "bg-rose-100 text-rose-800" },
};

export default async function AdminChatDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getSession(params.id);
  if (!session) notFound();

  return (
    <div>
      <Link
        href="/admin/chats"
        className="text-sm text-slate-500 hover:text-brand-500 inline-flex items-center gap-1 mb-3"
      >
        <ChevronLeft className="w-4 h-4" /> Quay lại danh sách
      </Link>

      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Chi tiết hội thoại</h1>
          <p className="text-slate-500 text-sm mt-1 font-mono">{session.id}</p>
        </div>
        <AdminDeleteButton
          label="Xoá hội thoại"
          apiUrl={`/api/admin/chats/${session.id}`}
          confirmText="Xoá vĩnh viễn hội thoại này? Không thể khôi phục."
          redirectTo="/admin/chats"
        />
      </header>

      {/* Customer info */}
      <section className="card mb-6">
        <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <UserIcon className="w-4 h-4" /> Khách hàng
        </h2>
        {session.customerName ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <Field label="Họ tên" value={session.customerName} />
            <Field label="Email" value={session.customerEmail ?? "—"} />
            <Field label="Customer ID" value={<code className="font-mono text-xs">{session.customerId}</code>} />
          </div>
        ) : (
          <div className="text-sm text-slate-500 italic flex items-center gap-2">
            Khách vãng lai chưa đăng nhập (visitor hash:{" "}
            <code className="font-mono text-xs">{session.visitorHash ?? "—"}</code>)
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-100 text-xs">
          <Field label="Bắt đầu" value={new Date(session.startedAt).toLocaleString("vi-VN")} />
          <Field label="Cập nhật" value={new Date(session.lastMessageAt).toLocaleString("vi-VN")} />
          <Field label="Số tin nhắn" value={session.messages.length.toString()} />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
        {/* Conversation */}
        <section className="card">
          <h2 className="font-semibold text-slate-900 mb-4">Cuộc trò chuyện</h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-thin pr-2">
            {session.messages.map((m, i) => (
              <Bubble key={i} role={m.role} content={m.content} timestamp={m.timestamp} />
            ))}
          </div>
        </section>

        {/* Analysis panel */}
        <aside className="space-y-4">
          <ChatAnalysisPanel sessionId={session.id} initialAnalysis={session.analysis} />

          {session.analysis && (
            <>
              {/* Customer insight */}
              <section className="card">
                <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-brand-500" /> Chân dung khách
                </h3>
                <p className="text-sm text-slate-700">{session.analysis.customerInsight}</p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs text-slate-500">Cảm xúc:</span>
                  <span
                    className={`chip text-xs ${
                      SENTIMENT_LABEL[session.analysis.sentiment]?.color ?? "bg-slate-100"
                    }`}
                  >
                    {SENTIMENT_LABEL[session.analysis.sentiment]?.label ?? session.analysis.sentiment}
                  </span>
                </div>
              </section>

              {/* Topics / Symptoms / Goals */}
              <section className="card space-y-3">
                {session.analysis.topics.length > 0 && (
                  <ChipGroup
                    icon={Tag}
                    title="Chủ đề"
                    items={session.analysis.topics}
                    color="bg-slate-100 text-slate-700"
                  />
                )}
                {session.analysis.symptoms.length > 0 && (
                  <ChipGroup
                    icon={Activity}
                    title="Triệu chứng / Vấn đề"
                    items={session.analysis.symptoms}
                    color="bg-amber-100 text-amber-800"
                  />
                )}
                {session.analysis.goals.length > 0 && (
                  <ChipGroup
                    icon={Target}
                    title="Mục tiêu"
                    items={session.analysis.goals}
                    color="bg-emerald-100 text-emerald-800"
                  />
                )}
                {session.analysis.marketingTags.length > 0 && (
                  <ChipGroup
                    icon={Heart}
                    title="Marketing tags"
                    items={session.analysis.marketingTags}
                    color="bg-brand-100 text-brand-700"
                  />
                )}
              </section>

              {/* Upsell */}
              {session.analysis.upsellProducts.length > 0 && (
                <section className="card">
                  <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-500" /> Gợi ý upsell
                  </h3>
                  <ul className="space-y-3">
                    {session.analysis.upsellProducts.map((u) => {
                      const p = mockProducts.find((mp) => mp.slug === u.slug);
                      return (
                        <li key={u.slug} className="border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                          <Link
                            href={`/admin/products/${u.slug}/edit`}
                            className="font-medium text-slate-900 hover:text-brand-500 text-sm"
                          >
                            {u.name}
                          </Link>
                          {p && (
                            <div className="text-xs text-slate-500">{formatVnd(p.priceVnd)}</div>
                          )}
                          <p className="text-xs text-slate-700 mt-1 italic">→ {u.reason}</p>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {/* Recommended action */}
              {session.analysis.recommendedAction && (
                <section className="card bg-brand-50 border-brand-200">
                  <h3 className="font-semibold text-brand-900 mb-2 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" /> Hành động đề xuất
                  </h3>
                  <p className="text-sm text-brand-900">{session.analysis.recommendedAction}</p>
                </section>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-medium text-slate-900 mt-0.5">{value}</div>
    </div>
  );
}

function Bubble({
  role,
  content,
  timestamp,
}: {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[85%]">
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
            isUser
              ? "bg-brand-500 text-white rounded-br-md"
              : "bg-slate-100 text-slate-900 rounded-bl-md"
          }`}
        >
          {content}
        </div>
        <div className={`text-[10px] text-slate-400 mt-1 ${isUser ? "text-right" : ""}`}>
          {new Date(timestamp).toLocaleString("vi-VN")}
        </div>
      </div>
    </div>
  );
}

function ChipGroup({
  icon: Icon,
  title,
  items,
  color,
}: {
  icon: any;
  title: string;
  items: string[];
  color: string;
}) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5" /> {title}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {items.map((t, i) => (
          <span key={i} className={`chip text-xs ${color}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
