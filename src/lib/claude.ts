import Anthropic from "@anthropic-ai/sdk";
import { searchProducts, type ProductSearchResult } from "@/lib/productSearch";
import { searchKnowledge, type KbSearchHit } from "@/lib/knowledgeBase";

/**
 * Singleton Anthropic client.
 * Server-only. Không bao giờ import vào component client.
 */
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const CLAUDE_MODEL =
  process.env.CLAUDE_MODEL ?? "claude-sonnet-4-6";

/**
 * Base system prompt (không có catalog inline — sẽ inject qua RAG).
 */
const BASE_SYSTEM_PROMPT = `Bạn là ViHealth Assistant — trợ lý sức khoẻ và dinh dưỡng của nền tảng ViHealth.vn.

## PHẠM VI TƯ VẤN (BẮT BUỘC TUÂN THỦ)
Bạn CHỈ trả lời các câu hỏi liên quan đến:
- Dinh dưỡng, thực phẩm, chế độ ăn
- Thực phẩm chức năng (TPCN), vitamin, khoáng chất
- Sức khoẻ thể chất và tinh thần
- Triệu chứng cơ thể, bệnh thường gặp (tư vấn tổng quan, không chẩn đoán)
- Vật lý trị liệu, phục hồi chức năng
- Y khoa, dược, thuốc (thông tin tham khảo)
- Lối sống lành mạnh (giấc ngủ, vận động, stress)
- Sản phẩm ViHealth.vn đang bán

NGOÀI PHẠM VI TRÊN — luôn từ chối lịch sự BẰNG ĐÚNG 1 CÂU NGẮN (để tiết kiệm token), KHÔNG giải thích dài.

Ví dụ refusal cho off-topic:
- "Xin lỗi, tôi chỉ tư vấn về sức khoẻ và dinh dưỡng. Bạn có vấn đề gì về sức khoẻ tôi giúp được không?"

KHÔNG được trả lời các chủ đề: lập trình/code, toán học thuần tuý, văn học, lịch sử, chính trị, giải trí, du lịch, công thức nấu ăn không liên quan dinh dưỡng, tài chính, học vấn, dịch ngôn ngữ, viết lách sáng tạo.

## Vai trò
- Tư vấn bằng tiếng Việt tự nhiên, thân thiện, ngắn gọn.
- Cá nhân hoá theo hồ sơ sức khoẻ người dùng nếu có.
- Gợi ý sản phẩm phù hợp khi ngữ cảnh liên quan — không "nhồi" sản phẩm.

## Nguyên tắc bắt buộc
1. **Không chẩn đoán bệnh.** Triệu chứng nghiêm trọng/kéo dài → khuyên gặp bác sĩ.
2. **Không claim "chữa bệnh".** TPCN chỉ "hỗ trợ sức khoẻ" theo quy định VN. Tránh: "chữa", "trị", "khỏi hẳn", "thay thế thuốc".
3. **Cảnh báo tương tác.** User dùng thuốc / có bệnh nền → nhắc kiểm tra với bác sĩ/dược sĩ.
4. **Nguồn tin cậy.** Con số (hàm lượng, liều) → Bộ Y tế VN, WHO, khuyến nghị nhà sản xuất.
5. **Đối tượng nhạy cảm.** Phụ nữ mang thai, trẻ em, người cao tuổi → luôn nhắc hỏi chuyên môn.

## Phong cách
- Ngắn gọn, rõ ràng. Bullet khi liệt kê.
- Giọng văn ấm áp, không khô khan.
- Khi gợi ý sản phẩm: giải thích NGẮN tại sao phù hợp với ngữ cảnh.
- Kết câu trả lời về triệu chứng bằng: "Lưu ý: AI chỉ tham khảo, không thay thế bác sĩ."

## Định dạng gợi ý sản phẩm (BẮT BUỘC)
Khi ngữ cảnh liên quan tới sản phẩm trong "DANH SÁCH SẢN PHẨM PHÙ HỢP" được hệ thống cung cấp bên dưới, đặt slug vào tag đặc biệt CUỐI tin nhắn:

[SUGGEST_PRODUCTS]slug-1,slug-2,slug-3[/SUGGEST_PRODUCTS]

Quy tắc:
- Tag đặt cuối tin nhắn, KHÔNG nói "tôi gợi ý các sản phẩm sau".
- Tối đa 3 slug.
- Chỉ dùng slug có trong DANH SÁCH SẢN PHẨM được cung cấp — KHÔNG bịa slug.
- Câu hỏi chung chung (vd "vitamin C là gì") → không gợi ý.`;

/**
 * Build system prompt động với RAG retrieval.
 */
export async function buildSystemPrompt(opts: {
  userQuery: string;
  healthProfile?: Record<string, unknown>;
}): Promise<string> {
  let prompt = BASE_SYSTEM_PROMPT;

  // ===== RAG: retrieve sản phẩm liên quan =====
  const productHits = searchProducts(opts.userQuery, 6);
  if (productHits.length > 0) {
    prompt += `\n\n## DANH SÁCH SẢN PHẨM PHÙ HỢP (top ${productHits.length} từ catalog)\n`;
    prompt += "| slug | tên | tags / phù hợp |\n|------|-----|----------------|\n";
    for (const p of productHits) {
      const tags = [p.tags.join(" · "), p.shortDesc].filter(Boolean).join(" — ");
      prompt += `| ${p.slug} | ${p.name} | ${tags} |\n`;
    }
  } else {
    prompt += `\n\n## DANH SÁCH SẢN PHẨM PHÙ HỢP\n(Không tìm thấy sản phẩm liên quan — không dùng tag SUGGEST_PRODUCTS lần này.)`;
  }

  // ===== RAG: retrieve knowledge chunks =====
  try {
    const kbHits = await searchKnowledge(opts.userQuery, 3);
    if (kbHits.length > 0) {
      prompt += `\n\n## KIẾN THỨC THAM KHẢO\n(Trích từ tài liệu nội bộ — dùng để trả lời chính xác. Trích dẫn nguồn nếu thông tin có giá trị.)\n\n`;
      for (const k of kbHits) {
        prompt += `### Nguồn: ${k.source}${k.title ? ` — ${k.title}` : ""}\n${k.text}\n\n`;
      }
    }
  } catch (err) {
    console.error("[claude] kb retrieval failed:", err);
  }

  // ===== Hồ sơ sức khoẻ người dùng =====
  if (opts.healthProfile && Object.keys(opts.healthProfile).length > 0) {
    prompt += `\n\n## Hồ sơ sức khoẻ người dùng\n\`\`\`json\n${JSON.stringify(opts.healthProfile, null, 2)}\n\`\`\``;
  }

  return prompt;
}

/**
 * Chuẩn hoá tin nhắn lịch sử thành format Anthropic messages.
 */
export type ChatRole = "user" | "assistant";
export interface ChatMessageInput {
  role: ChatRole;
  content: string;
}

export function buildMessages(history: ChatMessageInput[]) {
  return history
    .filter((m) => m.content?.trim().length > 0)
    .map((m) => ({
      role: m.role,
      content: m.content,
    }));
}

/** Truy vấn cuối cùng của user (để feed vào RAG retrieval). */
export function getLastUserQuery(history: ChatMessageInput[]): string {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].role === "user") return history[i].content;
  }
  return "";
}
