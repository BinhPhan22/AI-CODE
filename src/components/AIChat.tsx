"use client";

import { useRef, useState, useEffect } from "react";
import { Send, Sparkles, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSuggestedProducts } from "@/store/suggestedProducts";
import { cleanForDisplay, extractSuggestions } from "@/lib/parseSuggestions";

type Role = "user" | "assistant";
interface Message {
  role: Role;
  content: string; // raw text — chứa cả tag [SUGGEST_PRODUCTS]
}

const SUGGESTED_PROMPTS = [
  "Tôi hay mất ngủ, nên dùng gì?",
  "Tôi 32 tuổi, dân văn phòng, nên bổ sung gì?",
  "Tôi muốn giảm cân lành mạnh",
  "Da khô, nhăn — nên dùng sản phẩm gì?",
];

export default function AIChat({
  fullscreen = false,
}: {
  fullscreen?: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const setSlugs = useSuggestedProducts((s) => s.setSlugs);
  const clearSlugs = useSuggestedProducts((s) => s.clear);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const newHistory: Message[] = [
      ...messages,
      { role: "user", content: trimmed },
      { role: "assistant", content: "" },
    ];
    setMessages(newHistory);
    setInput("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newHistory
            .filter((_, i) => i < newHistory.length - 1)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Không kết nối được tới AI. Vui lòng thử lại.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (!data) continue;
          try {
            const evt = JSON.parse(data) as
              | { type: "delta"; text: string }
              | { type: "done" }
              | { type: "error"; error: string };
            if (evt.type === "delta") {
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = {
                  role: "assistant",
                  content: copy[copy.length - 1].content + evt.text,
                };
                return copy;
              });
            } else if (evt.type === "done") {
              // Stream xong — parse tag SUGGEST_PRODUCTS từ tin cuối
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  const slugs = extractSuggestions(last.content);
                  if (slugs.length > 0) setSlugs(slugs);
                }
                return prev;
              });
            } else if (evt.type === "error") {
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = {
                  role: "assistant",
                  content: `⚠️ ${evt.error}`,
                };
                return copy;
              });
            }
          } catch {
            // skip malformed chunk
          }
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content:
            err instanceof Error
              ? `⚠️ ${err.message}`
              : "⚠️ Có lỗi xảy ra.",
        };
        return copy;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  function reset() {
    setMessages([]);
    setInput("");
    clearSlugs();
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col",
        fullscreen ? "h-[calc(100vh-200px)]" : "h-[480px]",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-brand-light/40">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              ViHealth Assistant
            </div>
            <div className="text-[11px] text-slate-500">
              Powered by Claude · trực tuyến 24/7
            </div>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={reset}
            className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Mới
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 px-4">
            <Sparkles className="w-8 h-8 text-brand-400 mb-3" />
            <p className="text-sm">
              Xin chào! Tôi có thể giúp gì cho sức khoẻ của bạn hôm nay?
            </p>
            <p className="text-[10px] text-slate-400 mt-2 max-w-xs leading-relaxed">
              Nội dung trò chuyện có thể được lưu lại để cải thiện dịch vụ. Xem{" "}
              <a href="/policy/privacy" className="text-brand-500 underline" target="_blank">
                chính sách bảo mật
              </a>.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 justify-center">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => send(p)}
                  className="text-xs px-3 py-1.5 rounded-full border border-brand-200 bg-brand-50 text-brand-dark hover:bg-brand-100"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <Bubble
              key={i}
              role={m.role}
              text={m.content}
              isLast={i === messages.length - 1}
              isStreaming={isStreaming}
            />
          ))
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="border-t border-slate-100 p-3 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Hỏi về dinh dưỡng, TPCN, sức khoẻ..."
          className="input"
          disabled={isStreaming}
        />
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          className="btn-primary px-4"
          aria-label="Gửi"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

function Bubble({
  role,
  text,
  isLast,
  isStreaming,
}: {
  role: Role;
  text: string;
  isLast: boolean;
  isStreaming: boolean;
}) {
  const isUser = role === "user";
  // Với assistant — ẩn tag SUGGEST_PRODUCTS khỏi display, kể cả khi đang stream dở
  const displayText = isUser ? text : cleanForDisplay(text);
  const showTyping =
    !isUser && isLast && isStreaming && displayText.length === 0;

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed",
          isUser
            ? "bg-brand-500 text-white rounded-br-md"
            : "bg-slate-100 text-slate-900 rounded-bl-md",
        )}
      >
        {showTyping ? (
          <span className="inline-flex gap-1">
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
          </span>
        ) : (
          displayText
        )}
      </div>
    </div>
  );
}
