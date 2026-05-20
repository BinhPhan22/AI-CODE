import type { Metadata } from "next";
import Link from "next/link";
import { Filter as FilterIcon } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductFilter from "@/components/ProductFilter";
import SortSelect from "@/components/SortSelect";
import { listProducts } from "@/lib/productStore";
import { search as tfidfSearch, buildIndex } from "@/lib/textSearch";

export const metadata: Metadata = {
  title: "Sản phẩm",
  description: "Danh mục thực phẩm chức năng và sức khoẻ tại ViHealth.vn",
};

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string;
  category?: string;
  brand?: string;
  priceMin?: string;
  priceMax?: string;
  rating?: string;
  sort?: "popular" | "price-asc" | "price-desc" | "rating" | "newest";
  page?: string;
}

const PAGE_SIZE = 12;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const allProducts = await listProducts();

  // ===== Filter =====
  let filtered = [...allProducts];

  if (searchParams.category) {
    filtered = filtered.filter((p) => p.category === searchParams.category);
  }
  if (searchParams.brand) {
    const brands = searchParams.brand.split(",").map((b) => b.trim());
    filtered = filtered.filter((p) => brands.includes(p.brand));
  }
  if (searchParams.priceMin) {
    const min = Number(searchParams.priceMin);
    if (!isNaN(min)) filtered = filtered.filter((p) => p.priceVnd >= min);
  }
  if (searchParams.priceMax) {
    const max = Number(searchParams.priceMax);
    if (!isNaN(max)) filtered = filtered.filter((p) => p.priceVnd <= max);
  }
  if (searchParams.rating) {
    const minRating = Number(searchParams.rating);
    if (!isNaN(minRating)) filtered = filtered.filter((p) => p.rating >= minRating);
  }

  // Search bằng TF-IDF nếu có query
  if (searchParams.q?.trim()) {
    const idx = buildIndex(
      filtered.map((p) => ({
        id: p.slug,
        text: `${p.name} ${p.name} ${p.shortDesc} ${p.tags.join(" ")} ${p.tags.join(" ")} ${p.category} ${p.brand}`,
      })),
    );
    const hits = tfidfSearch(idx, searchParams.q, { topK: 100, threshold: 0.05 });
    const order = new Map(hits.map((h, i) => [h.id, i]));
    filtered = filtered
      .filter((p) => order.has(p.slug))
      .sort((a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0));
  }

  // ===== Sort =====
  const sort = searchParams.sort ?? "popular";
  if (sort === "price-asc") filtered.sort((a, b) => a.priceVnd - b.priceVnd);
  else if (sort === "price-desc") filtered.sort((a, b) => b.priceVnd - a.priceVnd);
  else if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
  else if (sort === "newest") filtered.reverse();
  else if (sort === "popular" && !searchParams.q) {
    filtered.sort((a, b) => b.reviewCount - a.reviewCount);
  }

  // ===== Pagination =====
  const page = Math.max(1, Number(searchParams.page) || 1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ===== Build available filter values =====
  const allCategories = Array.from(new Set(allProducts.map((p) => p.category))).sort();
  const allBrands = Array.from(new Set(allProducts.map((p) => p.brand))).sort();

  const hasActiveFilter = Boolean(
    searchParams.category || searchParams.brand || searchParams.q || searchParams.priceMin || searchParams.priceMax || searchParams.rating,
  );

  return (
    <div className="container-content py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">
          {searchParams.q ? (
            <>Kết quả cho &quot;<span className="text-brand-500">{searchParams.q}</span>&quot;</>
          ) : searchParams.category ? (
            searchParams.category
          ) : (
            "Tất cả sản phẩm"
          )}
        </h1>
        <p className="text-slate-600 mt-1">
          {filtered.length} sản phẩm
          {hasActiveFilter && (
            <Link href="/products" className="ml-3 text-sm text-brand-500 hover:underline">
              · Xoá bộ lọc
            </Link>
          )}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
        <ProductFilter
          categories={allCategories}
          brands={allBrands}
          current={searchParams}
        />

        <section>
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4 gap-3">
            <span className="text-sm text-slate-500">
              Trang {page}/{totalPages}
            </span>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-slate-600">Sắp xếp:</span>
              <SortSelect defaultValue={sort} />
            </label>
          </div>

          {/* Grid */}
          {pageItems.length === 0 ? (
            <div className="card text-center py-16">
              <FilterIcon className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <p className="text-slate-700 font-medium">Không tìm thấy sản phẩm phù hợp</p>
              <p className="text-sm text-slate-500 mt-1">Thử xoá một số bộ lọc hoặc tìm từ khoá khác.</p>
              <Link href="/products" className="btn-primary mt-4 inline-flex">
                Xem tất cả
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {pageItems.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const params = new URLSearchParams();
                Object.entries(searchParams).forEach(([k, v]) => {
                  if (v && k !== "page") params.set(k, String(v));
                });
                params.set("page", String(p));
                return (
                  <Link
                    key={p}
                    href={`/products?${params.toString()}`}
                    className={`w-9 h-9 rounded-lg text-sm font-medium flex items-center justify-center ${
                      p === page
                        ? "bg-brand-500 text-white"
                        : "text-slate-700 hover:bg-brand-50"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
