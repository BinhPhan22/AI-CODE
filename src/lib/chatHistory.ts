/**
 * Chat history store — lưu mọi cuộc trò chuyện AI vào data/chat-sessions.json.
 *
 * Mỗi session = 1 cuộc trò chuyện (bound bởi cookie `vihealth_chat_session`).
 * Khi customer login → gắn thêm customerId.
 *
 * Khi DB sẵn sàng: chuyển sang prisma.chatConversation + chatMessage.
 *
 * Lưu ý quyền riêng tư: nội dung chat là dữ liệu y tế nhạy cảm.
 * Chỉ super_admin + admin xem được (qua middleware + RBAC).
 */

import { promises as fs } from "fs";
import path from "path";
import { randomBytes } from "crypto";

const FILE = path.join(process.cwd(), "data", "chat-sessions.json");

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface UpsellSuggestion {
  slug: string;
  name: string;
  reason: string;
}

export interface ChatAnalysis {
  summary: string;
  topics: string[];
  symptoms: string[];
  goals: string[];
  sentiment: "positive" | "neutral" | "concerned" | "frustrated";
  customerInsight: string;
  upsellProducts: UpsellSuggestion[];
  marketingTags: string[];
  recommendedAction: string;
  generatedAt: string;
  model: string;
  tokensUsed?: number;
}

export interface ChatSession {
  id: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  /** Tóm tắt vài chữ — lấy từ câu hỏi đầu tiên. Sinh tự động. */
  title?: string;
  messages: ChatMessage[];
  startedAt: string;
  lastMessageAt: string;
  /** AI analysis cached — chỉ chạy khi admin bấm nút "Phân tích". */
  analysis?: ChatAnalysis;
  /** IP hash (anonymized) để rate-limit / phát hiện spam. */
  visitorHash?: string;
}

async function readAll(): Promise<ChatSession[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as ChatSession[];
  } catch {
    return [];
  }
}

async function writeAll(sessions: ChatSession[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(sessions, null, 2), "utf8");
}

export function generateSessionId(): string {
  return `chat_${Date.now().toString(36)}_${randomBytes(4).toString("hex")}`;
}

/** Append 1 message vào session — tạo mới nếu chưa có. */
export async function appendMessage(input: {
  sessionId: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  visitorHash?: string;
  role: "user" | "assistant";
  content: string;
}): Promise<ChatSession> {
  const all = await readAll();
  const now = new Date().toISOString();
  let session = all.find((s) => s.id === input.sessionId);

  if (!session) {
    // Title = câu user đầu tiên (max 60 chars)
    const title =
      input.role === "user"
        ? input.content.slice(0, 60).trim() + (input.content.length > 60 ? "…" : "")
        : "(Hội thoại mới)";
    session = {
      id: input.sessionId,
      customerId: input.customerId,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      visitorHash: input.visitorHash,
      title,
      messages: [],
      startedAt: now,
      lastMessageAt: now,
    };
    all.unshift(session);
  } else if (input.customerId && !session.customerId) {
    // User mới login giữa session → gắn customerId
    session.customerId = input.customerId;
    session.customerName = input.customerName;
    session.customerEmail = input.customerEmail;
  }

  session.messages.push({
    role: input.role,
    content: input.content,
    timestamp: now,
  });
  session.lastMessageAt = now;

  await writeAll(all);
  return session;
}

export async function getSession(id: string): Promise<ChatSession | null> {
  const all = await readAll();
  return all.find((s) => s.id === id) ?? null;
}

export async function setAnalysis(
  sessionId: string,
  analysis: ChatAnalysis,
): Promise<ChatSession | null> {
  const all = await readAll();
  const idx = all.findIndex((s) => s.id === sessionId);
  if (idx === -1) return null;
  all[idx].analysis = analysis;
  await writeAll(all);
  return all[idx];
}

export async function deleteSession(id: string): Promise<boolean> {
  const all = await readAll();
  const next = all.filter((s) => s.id !== id);
  if (next.length === all.length) return false;
  await writeAll(next);
  return true;
}

export interface ChatListItem {
  id: string;
  title?: string;
  customerName?: string;
  customerEmail?: string;
  customerId?: string;
  messageCount: number;
  startedAt: string;
  lastMessageAt: string;
  hasAnalysis: boolean;
  /** Preview vài chữ tin nhắn user đầu tiên. */
  preview: string;
}

export async function listSessions(opts: {
  limit?: number;
  customerId?: string;
  withAnalysisOnly?: boolean;
} = {}): Promise<ChatListItem[]> {
  const all = await readAll();
  let filtered = all.slice();
  if (opts.customerId) {
    filtered = filtered.filter((s) => s.customerId === opts.customerId);
  }
  if (opts.withAnalysisOnly) {
    filtered = filtered.filter((s) => Boolean(s.analysis));
  }
  filtered.sort(
    (a, b) =>
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime(),
  );
  const list = filtered.slice(0, opts.limit ?? 200).map((s): ChatListItem => {
    const firstUser = s.messages.find((m) => m.role === "user");
    return {
      id: s.id,
      title: s.title,
      customerName: s.customerName,
      customerEmail: s.customerEmail,
      customerId: s.customerId,
      messageCount: s.messages.length,
      startedAt: s.startedAt,
      lastMessageAt: s.lastMessageAt,
      hasAnalysis: Boolean(s.analysis),
      preview:
        firstUser?.content.slice(0, 120).replace(/\s+/g, " ").trim() ?? "",
    };
  });
  return list;
}

export async function countSessions(): Promise<number> {
  return (await readAll()).length;
}
