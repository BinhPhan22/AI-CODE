/**
 * File parser — bóc text từ PDF, DOCX, XLSX, TXT.
 *
 * Dependencies (đã có trong package.json):
 *   pdf-parse  — PDF
 *   mammoth    — DOCX
 *   xlsx       — XLSX/XLS
 *
 * Trả về mảng chunk ~500 từ. Mỗi chunk có optional title (heading hoặc sheet name).
 */

import type { KbDocument } from "@/lib/knowledgeBase";

export interface ParsedChunk {
  title?: string;
  text: string;
}

const CHUNK_SIZE_WORDS = 500;
const CHUNK_OVERLAP_WORDS = 60;

/** Cắt text thành chunks ~500 từ với overlap 60 từ. */
export function chunkText(text: string, title?: string): ParsedChunk[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  if (words.length <= CHUNK_SIZE_WORDS) {
    return [{ title, text: cleaned }];
  }
  const chunks: ParsedChunk[] = [];
  let i = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + CHUNK_SIZE_WORDS).join(" ");
    chunks.push({ title, text: slice });
    if (i + CHUNK_SIZE_WORDS >= words.length) break;
    i += CHUNK_SIZE_WORDS - CHUNK_OVERLAP_WORDS;
  }
  return chunks;
}

/** Parser PDF — dùng pdf-parse. */
export async function parsePdf(buffer: Buffer, filename: string): Promise<ParsedChunk[]> {
  // dynamic import để tránh lỗi khi build (pdf-parse có quirks)
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return chunkText(data.text, filename.replace(/\.pdf$/i, ""));
}

/** Parser DOCX — dùng mammoth. */
export async function parseDocx(buffer: Buffer, filename: string): Promise<ParsedChunk[]> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return chunkText(result.value, filename.replace(/\.docx?$/i, ""));
}

/** Parser XLSX — mỗi sheet thành 1 hoặc nhiều chunk. */
export async function parseXlsx(buffer: Buffer, filename: string): Promise<ParsedChunk[]> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(buffer, { type: "buffer" });
  const allChunks: ParsedChunk[] = [];
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet, { strip: true });
    const chunks = chunkText(csv, `${filename} — ${sheetName}`);
    allChunks.push(...chunks);
  }
  return allChunks;
}

/** Parser TXT đơn giản. */
export async function parseTxt(buffer: Buffer, filename: string): Promise<ParsedChunk[]> {
  return chunkText(buffer.toString("utf8"), filename.replace(/\.txt$/i, ""));
}

/** Detect file type từ filename + parse. */
export async function parseFile(
  buffer: Buffer,
  filename: string,
): Promise<{ fileType: KbDocument["fileType"]; chunks: ParsedChunk[] }> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return { fileType: "pdf", chunks: await parsePdf(buffer, filename) };
  if (ext === "docx" || ext === "doc")
    return { fileType: "docx", chunks: await parseDocx(buffer, filename) };
  if (ext === "xlsx" || ext === "xls")
    return { fileType: "xlsx", chunks: await parseXlsx(buffer, filename) };
  if (ext === "txt") return { fileType: "txt", chunks: await parseTxt(buffer, filename) };
  throw new Error(`Định dạng không hỗ trợ: .${ext} (chỉ PDF, DOCX, XLSX, TXT)`);
}
