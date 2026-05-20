/**
 * Trích slug sản phẩm từ tag [SUGGEST_PRODUCTS]slug-1,slug-2[/SUGGEST_PRODUCTS]
 * trong response của Claude.
 *
 * - extractSuggestions: lấy tất cả slug từ text hoàn chỉnh (gọi sau khi stream xong)
 * - cleanForDisplay: ẩn tag khỏi UI ngay cả khi đang stream dở (có cả case unclosed)
 */

const FULL_TAG_RE = /\[SUGGEST_PRODUCTS\]([\s\S]*?)\[\/SUGGEST_PRODUCTS\]/g;
const PARTIAL_TAIL_RE = /\[SUGGEST_PRODUCTS\][^[]*$/;

export function extractSuggestions(text: string): string[] {
  const out: string[] = [];
  let m: RegExpExecArray | null;
  // Reset lastIndex defensively
  FULL_TAG_RE.lastIndex = 0;
  while ((m = FULL_TAG_RE.exec(text)) !== null) {
    const list = m[1]
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    out.push(...list);
  }
  return out;
}

export function cleanForDisplay(text: string): string {
  let cleaned = text.replace(FULL_TAG_RE, "");
  // Loại bỏ tag mở chưa có tag đóng (đang stream dở)
  cleaned = cleaned.replace(PARTIAL_TAIL_RE, "");
  // Dọn nhiều dòng trắng liên tiếp
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");
  return cleaned.trim();
}
