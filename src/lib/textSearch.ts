/**
 * TF-IDF text search — không cần embedding API.
 *
 * Hoạt động tốt cho:
 * - Catalog 10K+ sản phẩm tiếng Việt
 * - Knowledge base tài liệu y tế / dinh dưỡng
 *
 * Khi cần độ chính xác cao hơn (hiểu ngữ nghĩa), chuyển sang vectorStore.ts dùng
 * embedding API (OpenAI text-embedding-3-small hoặc Voyage).
 */

/** Normalize tiếng Việt: lowercase + bỏ dấu + ghép chữ không dấu để index. */
export function normalizeVi(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Tokenize: split theo whitespace, loại stopword tiếng Việt thông dụng. */
const STOPWORDS = new Set([
  "la", "va", "co", "khong", "duoc", "nay", "do", "cua", "cho", "voi",
  "trong", "ngoai", "toi", "ban", "minh", "ho", "ho", "len", "ra", "vao",
  "nhung", "neu", "hay", "den", "boi", "vi", "thi", "se", "da", "sap",
  "the", "moi", "moi", "nhieu", "it", "rat", "hon", "kem", "khi", "luc",
  "a", "an", "the", "is", "are", "was", "were", "of", "to", "in", "on",
]);

export function tokenize(text: string): string[] {
  return normalizeVi(text)
    .split(" ")
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/** Sinh n-gram để bắt cụm từ ngắn ("mat ngu", "tim mach"...). */
export function bigrams(tokens: string[]): string[] {
  const grams: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    grams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return grams;
}

/** Build từ điển document → tokens (kèm bigram). */
export function indexDocument(doc: { id: string; text: string }): IndexedDoc {
  const tokens = tokenize(doc.text);
  const grams = bigrams(tokens);
  const all = [...tokens, ...grams];
  const tf = new Map<string, number>();
  for (const t of all) tf.set(t, (tf.get(t) ?? 0) + 1);
  return {
    id: doc.id,
    tf,
    tokenCount: all.length,
    raw: doc.text,
  };
}

export interface IndexedDoc {
  id: string;
  tf: Map<string, number>;
  tokenCount: number;
  raw: string;
}

export interface SearchIndex {
  docs: IndexedDoc[];
  /** Số document chứa term (cho IDF). */
  df: Map<string, number>;
  /** Tổng số doc. */
  N: number;
}

export function buildIndex(documents: { id: string; text: string }[]): SearchIndex {
  const docs = documents.map(indexDocument);
  const df = new Map<string, number>();
  for (const d of docs) {
    for (const term of d.tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }
  return { docs, df, N: docs.length };
}

/** Score 1 doc theo truy vấn. TF-IDF với BM25-lite. */
function scoreDoc(idx: SearchIndex, doc: IndexedDoc, queryTokens: string[]): number {
  let score = 0;
  for (const q of queryTokens) {
    const tf = doc.tf.get(q) ?? 0;
    if (tf === 0) continue;
    const df = idx.df.get(q) ?? 0;
    const idf = Math.log(1 + (idx.N - df + 0.5) / (df + 0.5));
    // BM25 normalization
    const k1 = 1.5;
    const b = 0.75;
    const avgLen = Math.max(1, totalLen(idx) / Math.max(1, idx.N));
    const norm = (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.tokenCount) / avgLen));
    score += idf * norm;
  }
  return score;
}

let _totalLenCache: WeakMap<SearchIndex, number> = new WeakMap();
function totalLen(idx: SearchIndex): number {
  let cached = _totalLenCache.get(idx);
  if (cached !== undefined) return cached;
  let sum = 0;
  for (const d of idx.docs) sum += d.tokenCount;
  _totalLenCache.set(idx, sum);
  return sum;
}

/** Tìm kiếm — trả về top K kết quả với score > threshold. */
export function search(
  idx: SearchIndex,
  query: string,
  opts: { topK?: number; threshold?: number } = {},
): { id: string; score: number; raw: string }[] {
  const { topK = 5, threshold = 0.1 } = opts;
  const qTokens = [...tokenize(query), ...bigrams(tokenize(query))];
  if (qTokens.length === 0) return [];
  const scored = idx.docs.map((d) => ({
    id: d.id,
    score: scoreDoc(idx, d, qTokens),
    raw: d.raw,
  }));
  return scored
    .filter((s) => s.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
