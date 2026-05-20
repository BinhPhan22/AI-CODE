import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createHash } from "crypto";
import {
  anthropic,
  CLAUDE_MODEL,
  buildSystemPrompt,
  buildMessages,
  getLastUserQuery,
  type ChatMessageInput,
} from "@/lib/claude";
import { getCurrentCustomer } from "@/lib/customerAuth";
import { appendMessage, generateSessionId } from "@/lib/chatHistory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHAT_COOKIE = "vihealth_chat_session";
const CHAT_COOKIE_MAX_AGE = 60 * 60 * 24 * 90; // 90 ngày

/**
 * POST /api/chat
 * Body: { messages, healthProfile? }
 * Stream Claude response và persist toàn bộ messages vào chat-sessions.json.
 */
export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(
      JSON.stringify({ error: "Thiếu ANTHROPIC_API_KEY. Cấu hình .env.local" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  let body: {
    messages?: ChatMessageInput[];
    healthProfile?: Record<string, unknown>;
  };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const history = Array.isArray(body.messages) ? body.messages : [];
  if (history.length === 0) {
    return new Response(JSON.stringify({ error: "messages is empty" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ===== Session cookie + customer link =====
  const jar = cookies();
  let sessionId = jar.get(CHAT_COOKIE)?.value;
  if (!sessionId) {
    sessionId = generateSessionId();
    jar.set(CHAT_COOKIE, sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CHAT_COOKIE_MAX_AGE,
    });
  }
  const customer = await getCurrentCustomer();

  // Anonymized visitor hash (IP + UA salted)
  const visitorHash = createHash("sha256")
    .update((req.headers.get("x-forwarded-for") ?? "") + (req.headers.get("user-agent") ?? "") + (process.env.ADMIN_SESSION_SECRET ?? "dev"))
    .digest("hex")
    .slice(0, 16);

  // Persist tin nhắn user mới nhất TRƯỚC khi stream
  const lastUserMsg = history[history.length - 1];
  if (lastUserMsg?.role === "user" && lastUserMsg.content?.trim()) {
    try {
      await appendMessage({
        sessionId,
        customerId: customer?.id,
        customerName: customer?.fullName,
        customerEmail: customer?.email,
        visitorHash,
        role: "user",
        content: lastUserMsg.content,
      });
    } catch (err) {
      console.error("[chat] persist user message failed:", err);
    }
  }

  // ===== RAG retrieval + auto-inject health profile =====
  const userQuery = getLastUserQuery(history);
  const healthProfile =
    body.healthProfile ??
    (customer?.healthProfile
      ? { ...customer.healthProfile, fullName: customer.fullName }
      : undefined);

  const system = await buildSystemPrompt({ userQuery, healthProfile });
  const messages = buildMessages(history);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let fullText = "";
      try {
        const claudeStream = anthropic.messages.stream({
          model: CLAUDE_MODEL,
          max_tokens: 1024,
          system,
          messages,
        });

        for await (const event of claudeStream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            fullText += event.delta.text;
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`,
              ),
            );
          }
        }

        const final = await claudeStream.finalMessage();
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: "done",
              usage: final.usage,
              stop_reason: final.stop_reason,
            })}\n\n`,
          ),
        );
        controller.close();

        // Persist tin nhắn AI sau khi stream xong
        if (fullText.trim()) {
          try {
            await appendMessage({
              sessionId: sessionId!,
              customerId: customer?.id,
              customerName: customer?.fullName,
              customerEmail: customer?.email,
              visitorHash,
              role: "assistant",
              content: fullText,
            });
          } catch (err) {
            console.error("[chat] persist assistant message failed:", err);
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown Claude API error";
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", error: message })}\n\n`,
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
