/**
 * Phân tích đoạn chat user-AI để rút ra insight marketing + upsell.
 *
 * Dùng Claude Haiku 4.5 — rẻ hơn Sonnet ~10x, đủ tốt cho task phân tích structured output.
 *
 * Quy trình:
 *   1. Build text conversation từ messages
 *   2. Gọi Claude với system prompt structured output (JSON)
 *   3. Parse JSON → trả ChatAnalysis
 *   4. Caller lưu vào session.analysis (cache, không gọi lại lần sau)
 */

import { anthropic } from "@/lib/claude";
import { mockProducts } from "@/data/mockProducts";
import type { ChatMessage, ChatAnalysis } from "@/lib/chatHistory";

const ANALYZER_MODEL = "claude-haiku-4-5-20251001";

const ANALYZER_SYSTEM_PROMPT = `Bạn là chuyên gia phân tích hành vi khách hàng cho ViHealth.vn (TPCN & dinh dưỡng).
Nhiệm vụ: đọc cuộc trò chuyện giữa khách và AI tư vấn sức khoẻ, rút ra insight để hỗ trợ team marketing và sales.

QUAN TRỌNG:
- Trả về DUY NHẤT 1 JSON object (không markdown, không giải thích thêm).
- Tất cả text bằng tiếng Việt.
- Khi gợi ý sản phẩm upsell, BẮT BUỘC chọn slug từ catalog được cung cấp — không bịa.
- Nếu thông tin trong chat không đủ, trả mảng rỗng / chuỗi rỗng — đừng đoán bừa.

Format JSON output:
{
  "summary": "2-3 câu tóm tắt nhu cầu chính của khách",
  "topics": ["chủ đề chính 1", "chủ đề 2"],
  "symptoms": ["triệu chứng/bệnh được nhắc"],
  "goals": ["mục tiêu sức khoẻ user mong muốn"],
  "sentiment": "positive | neutral | concerned | frustrated",
  "customerInsight": "1-2 câu mô tả chân dung khách (độ tuổi ước tính, lối sống, mức độ quan tâm sức khoẻ)",
  "upsellProducts": [
    { "slug": "slug-tu-catalog", "name": "tên SP", "reason": "tại sao gợi ý cho khách NÀY" }
  ],
  "marketingTags": ["tag để segment", "vd: sleep_issues, weight_loss_intent, womens_health"],
  "recommendedAction": "hành động marketing cụ thể (vd: gửi email kèm voucher 10% cho dòng magie + ashwagandha)"
}`;

export async function analyzeChat(
  messages: ChatMessage[],
  customerInfo?: { fullName?: string; email?: string },
): Promise<ChatAnalysis> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Thiếu ANTHROPIC_API_KEY");
  }

  // Build catalog summary để analyzer biết slug nào available
  const catalogLines = mockProducts.slice(0, 60).map((p) => {
    const tags = p.tags.slice(0, 4).join(", ");
    return `- ${p.slug} | ${p.name} | ${p.category} | ${tags}`;
  });
  const catalogText = catalogLines.join("\n");

  // Build transcript
  const transcript = messages
    .filter((m) => m.content?.trim())
    .map((m) => `${m.role === "user" ? "KHÁCH" : "AI"}: ${m.content.trim()}`)
    .join("\n\n");

  const userPrompt = `## Catalog sản phẩm (slug | tên | category | tags)
${catalogText}

## Cuộc trò chuyện cần phân tích
${customerInfo?.fullName ? `Khách: ${customerInfo.fullName}${customerInfo.email ? ` (${customerInfo.email})` : ""}\n\n` : ""}${transcript}

## Yêu cầu
Phân tích đoạn chat trên theo đúng format JSON đã quy định. Chỉ trả JSON.`;

  const response = await anthropic.messages.create({
    model: ANALYZER_MODEL,
    max_tokens: 1500,
    system: ANALYZER_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  // Extract text from content blocks
  let rawText = "";
  for (const block of response.content) {
    if (block.type === "text") rawText += block.text;
  }

  // Strip markdown fence nếu Claude lỡ bọc
  rawText = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();

  // Tìm JSON object đầu tiên
  const start = rawText.indexOf("{");
  const end = rawText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI không trả về JSON hợp lệ");
  }
  const jsonStr = rawText.slice(start, end + 1);

  let parsed: any;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    throw new Error(`JSON parse failed: ${err instanceof Error ? err.message : String(err)}`);
  }

  // Validate slug trong upsellProducts
  const validSlugs = new Set(mockProducts.map((p) => p.slug));
  const upsell = Array.isArray(parsed.upsellProducts)
    ? parsed.upsellProducts
        .filter((u: any) => u?.slug && validSlugs.has(u.slug))
        .slice(0, 6)
        .map((u: any) => {
          const p = mockProducts.find((mp) => mp.slug === u.slug)!;
          return {
            slug: u.slug,
            name: p.name,
            reason: String(u.reason ?? "").trim() || "Phù hợp với nhu cầu khách",
          };
        })
    : [];

  const validSentiments = ["positive", "neutral", "concerned", "frustrated"] as const;
  const sentiment = validSentiments.includes(parsed.sentiment)
    ? parsed.sentiment
    : "neutral";

  const analysis: ChatAnalysis = {
    summary: String(parsed.summary ?? "").trim(),
    topics: Array.isArray(parsed.topics) ? parsed.topics.map(String).slice(0, 8) : [],
    symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms.map(String).slice(0, 10) : [],
    goals: Array.isArray(parsed.goals) ? parsed.goals.map(String).slice(0, 6) : [],
    sentiment,
    customerInsight: String(parsed.customerInsight ?? "").trim(),
    upsellProducts: upsell,
    marketingTags: Array.isArray(parsed.marketingTags)
      ? parsed.marketingTags.map(String).slice(0, 8)
      : [],
    recommendedAction: String(parsed.recommendedAction ?? "").trim(),
    generatedAt: new Date().toISOString(),
    model: ANALYZER_MODEL,
    tokensUsed:
      (response.usage?.input_tokens ?? 0) + (response.usage?.output_tokens ?? 0),
  };

  return analysis;
}
