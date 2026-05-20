import Link from "next/link";
import { listSessions } from "@/lib/chatHistory";
import { MessageSquare, Sparkles, User as UserIcon } from "lucide-react";

export const dynamic = "force-dynamic";

interface SearchParams {
  filter?: "all" | "with-analysis" | "logged-in";
}

export default async function AdminChatsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filter = searchParams.filter ?? "all";
  const sessions = await listSessions({
    limit: 200,
    withAnalysisOnly: filter === "with-analysis",
  });
  const filtered = filter === "logged-in"
    ? sessions.filter((s) => s.customerId)
    : sessions;

  const stats = {
    total: sessions.length,
    withCustomer: sessions.filter((s) => s.customerId).length,
    withAnalysis: sessions.filter((s) => s.hasAnalysis).length,
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-6 h-6" /> Lịch sử trò chuyện
        </h1>
        <p className="text-slate-600 mt-1">
          Xem lại các cuộc trò chuyện giữa khách hàng và AI. Bấm "Phân tích" để AI tóm tắt + gợi ý upsell/marketing.
        </p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <Stat label="Tổng cuộc chat" value={stats.total} />
        <Stat label="Khách đã đăng ký" value={stats.withCustomer} sub={`${Math.round((stats.withCustomer / Math.max(1, stats.total)) * 100)}%`} />
        <Stat label="Đã phân tích" value={stats.withAnalysis} />
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { key: "all", label: "Tất cả" },
          { key: "logged-in", label: "Khách đăng nhập" },
          { key: "with-analysis", label: "Đã phân tích" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/admin/chats" : `/admin/chats?filter=${tab.key}`}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === tab.key
                ? "bg-brand-500 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-brand-50 hover:text-brand-700"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16 text-slate-500">
          <MessageSquare className="w-10 h-10 mx-auto text-slate-300 mb-3" />
          <p className="text-sm">Chưa có cuộc trò chuyện nào.</p>
          <p className="text-xs text-slate-400 mt-1">
            Khi khách dùng AI chat trên website, log sẽ hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2 font-medium">Khách</th>
                <th className="py-2 font-medium">Câu hỏi đầu</th>
                <th className="py-2 font-medium text-center">Tin nhắn</th>
                <th className="py-2 font-medium">Bắt đầu</th>
                <th className="py-2 font-medium">Cập nhật</th>
                <th className="py-2 font-medium text-center">Phân tích</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                  <td className="py-3">
                    {s.customerName ? (
                      <div>
                        <div className="font-medium text-slate-900 text-sm">{s.customerName}</div>
                        {s.customerEmail && (
                          <div className="text-xs text-slate-500">{s.customerEmail}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic flex items-center gap-1">
                        <UserIcon className="w-3 h-3" />
                        Khách vãng lai
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/chats/${s.id}`}
                      className="text-slate-700 hover:text-brand-700 line-clamp-2 max-w-md"
                    >
                      {s.preview || s.title || <em className="text-slate-400">(rỗng)</em>}
                    </Link>
                  </td>
                  <td className="py-3 text-center text-slate-700">{s.messageCount}</td>
                  <td className="py-3 text-xs text-slate-500">
                    {new Date(s.startedAt).toLocaleString("vi-VN")}
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {new Date(s.lastMessageAt).toLocaleString("vi-VN")}
                  </td>
                  <td className="py-3 text-center">
                    {s.hasAnalysis ? (
                      <span className="chip bg-brand-100 text-brand-700 text-xs inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Có
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
        🔒 <strong>Quyền riêng tư:</strong> Nội dung chat là dữ liệu sức khoẻ nhạy cảm. Chỉ super_admin và admin xem được. Việc xem/phân tích phải tuân thủ NĐ 13/2023 về bảo vệ dữ liệu cá nhân.
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="card">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}
