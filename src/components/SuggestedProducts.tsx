"use client";

import { Sparkles } from "lucide-react";
import { useSuggestedProducts } from "@/store/suggestedProducts";
import ProductCard from "@/components/ProductCard";
import { mockProducts, getProductBySlug } from "@/data/mockProducts";

interface Props {
  /** "left" hoặc "right" — quyết định fallback nào (sản phẩm khác nhau hai bên). */
  side: "left" | "right";
  /** Số sản phẩm tối đa hiển thị. */
  limit?: number;
}

export default function SuggestedProducts({ side, limit = 2 }: Props) {
  const slugs = useSuggestedProducts((s) => s.slugs);
  const hasSuggestions = useSuggestedProducts((s) => s.hasSuggestions);

  // Khi AI đã gợi ý → chia đôi danh sách: trái và phải lấy phần khác nhau
  let products;
  if (hasSuggestions) {
    const resolved = slugs
      .map((slug) => getProductBySlug(slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    if (side === "left") {
      products = resolved.slice(0, limit);
    } else {
      products = resolved.slice(limit, limit * 2);
      // Nếu AI gợi ý ít, fill thêm từ phần đầu để đỡ trống
      if (products.length === 0) products = resolved.slice(0, limit);
    }
  } else {
    // Default — hiển thị sản phẩm phổ biến
    if (side === "left") {
      products = mockProducts.slice(0, limit);
    } else {
      products = mockProducts.slice(limit, limit * 2);
    }
  }

  const title = hasSuggestions
    ? side === "left"
      ? "AI gợi ý cho bạn"
      : "Có thể bạn cần"
    : side === "left"
      ? "Phổ biến"
      : "Bán chạy";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5">
        {hasSuggestions && <Sparkles className="w-3.5 h-3.5 text-brand-500" />}
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-dark">
          {title}
        </p>
      </div>
      {products.length > 0 ? (
        products.map((p) => <ProductCard key={p.slug} product={p} compact />)
      ) : (
        <div className="card text-xs text-slate-400 text-center py-6">
          Chưa có gợi ý.
        </div>
      )}
      {hasSuggestions && (
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Gợi ý dựa trên hội thoại với AI. Vui lòng đọc thành phần & cảnh báo
          trước khi dùng.
        </p>
      )}
    </div>
  );
}
