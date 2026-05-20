import type { Metadata } from "next";
import AIChat from "@/components/AIChat";
import HealthDisclaimer from "@/components/HealthDisclaimer";
import { Sparkles, History, BookmarkPlus } from "lucide-react";

export const metadata: Metadata = {
  title: "Hỏi AI sức khoẻ",
  description:
    "Trò chuyện chuyên sâu với AI sức khoẻ ViHealth — tư vấn cá nhân hoá 24/7.",
};

export default function ChatPage() {
  // Mock conversation list — sẽ thay bằng query DB
  const conversations = [
    { id: "1", title: "Mất ngủ và lo âu", date: "Hôm nay" },
    { id: "2", title: "Bổ sung Vitamin D mùa đông", date: "Hôm qua" },
    { id: "3", title: "Tăng cân lành mạnh", date: "3 ngày trước" },
  ];

  return (
    <div className="container-content py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        {/* Sidebar lịch sử */}
        <aside className="card h-fit">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4" />
              Lịch sử
            </h2>
            <button className="btn-ghost text-xs" aria-label="Lưu hội thoại">
              <BookmarkPlus className="w-4 h-4" />
            </button>
          </div>
          <ul className="space-y-1">
            {conversations.map((c) => (
              <li key={c.id}>
                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-brand-50 transition">
                  <div className="text-sm font-medium text-slate-900 line-clamp-1">
                    {c.title}
                  </div>
                  <div className="text-xs text-slate-500">{c.date}</div>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* Chat full screen */}
        <div>
          <div className="mb-4">
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              Hỏi AI sức khoẻ
            </h1>
            <p className="text-slate-600 mt-1 text-sm">
              Tư vấn chuyên sâu với hồ sơ sức khoẻ cá nhân hoá.
            </p>
          </div>

          <AIChat fullscreen />

          <div className="mt-4">
            <HealthDisclaimer />
          </div>
        </div>
      </div>
    </div>
  );
}
