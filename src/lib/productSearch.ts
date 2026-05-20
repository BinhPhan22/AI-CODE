/**
 * Semantic search trên catalog sản phẩm.
 *
 * Cách dùng:
 *   const results = await searchProducts("tôi hay mất ngủ, stress", 5);
 *   // → [{ slug, name, score }, ...]
 *
 * Tự động rebuild index khi mockProducts thay đổi (in-memory cache).
 */

import { buildIndex, search, type SearchIndex } from "@/lib/textSearch";
import { mockProducts, type MockProduct } from "@/data/mockProducts";

let _index: SearchIndex | null = null;
let _indexedAt = 0;
const REBUILD_INTERVAL_MS = 60_000; // 1 phút

function getIndex(): SearchIndex {
  const now = Date.now();
  if (_index && now - _indexedAt < REBUILD_INTERVAL_MS) return _index;
  const docs = mockProducts.map((p) => ({
    id: p.slug,
    // Gộp các trường text thành 1 chuỗi index — boost name + tags + shortDesc
    text: [
      p.name,
      p.name, // double weight name
      p.shortDesc ?? "",
      p.tags.join(" "),
      p.tags.join(" "), // double weight tags
      p.category,
      p.brand,
      p.description ?? "",
      p.aiSummary ?? "",
    ].join(" "),
  }));
  _index = buildIndex(docs);
  _indexedAt = now;
  return _index;
}

/** Force rebuild khi admin sửa sản phẩm. */
export function invalidateProductIndex() {
  _index = null;
}

export interface ProductSearchResult {
  slug: string;
  name: string;
  shortDesc: string;
  tags: string[];
  category: string;
  score: number;
}

/**
 * Tìm sản phẩm phù hợp nhất với truy vấn (triệu chứng/nhu cầu của user).
 */
export function searchProducts(query: string, topK = 5): ProductSearchResult[] {
  const idx = getIndex();
  const hits = search(idx, query, { topK, threshold: 0.05 });
  return hits
    .map((h) => {
      const p = mockProducts.find((mp) => mp.slug === h.id);
      if (!p) return null;
      return {
        slug: p.slug,
        name: p.name,
        shortDesc: p.shortDesc,
        tags: p.tags,
        category: p.category,
        score: h.score,
      };
    })
    .filter((x): x is ProductSearchResult => x !== null);
}

/** Lấy sản phẩm theo slug — phục vụ component render. */
export function getProductsBySlug(slugs: string[]): MockProduct[] {
  const map = new Map(mockProducts.map((p) => [p.slug, p]));
  return slugs.map((s) => map.get(s)).filter((p): p is MockProduct => Boolean(p));
}
