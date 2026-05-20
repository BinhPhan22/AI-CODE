"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Filter as FilterIcon, X } from "lucide-react";

const PRICE_BUCKETS = [
  { key: "lt300", label: "Dưới 300.000₫", min: 0, max: 300000 },
  { key: "300-700", label: "300.000₫ – 700.000₫", min: 300000, max: 700000 },
  { key: "700-1200", label: "700.000₫ – 1.200.000₫", min: 700000, max: 1200000 },
  { key: "gt1200", label: "Trên 1.200.000₫", min: 1200000, max: 99999999 },
];

interface Current {
  category?: string;
  brand?: string;
  priceMin?: string;
  priceMax?: string;
  rating?: string;
  q?: string;
  sort?: string;
}

export default function ProductFilter({
  categories,
  brands,
  current,
}: {
  categories: string[];
  brands: string[];
  current: Current;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const currentBrands = (current.brand ?? "").split(",").filter(Boolean);

  /** Build URL với params mới (giữ các param khác). */
  function buildUrl(patch: Partial<Current>) {
    const params = new URLSearchParams();
    const merged = { ...current, ...patch } as Record<string, string | undefined>;
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    // Reset page khi đổi filter
    params.delete("page");
    return `${pathname}?${params.toString()}`;
  }

  function navigate(patch: Partial<Current>) {
    router.push(buildUrl(patch));
  }

  function toggleBrand(b: string) {
    const next = currentBrands.includes(b)
      ? currentBrands.filter((x) => x !== b)
      : [...currentBrands, b];
    navigate({ brand: next.join(",") || undefined });
  }

  function setPriceBucket(min?: number, max?: number) {
    navigate({
      priceMin: min !== undefined ? String(min) : undefined,
      priceMax: max !== undefined ? String(max) : undefined,
    });
  }

  const activeBucket = PRICE_BUCKETS.find(
    (b) => current.priceMin === String(b.min) && current.priceMax === String(b.max),
  );

  const hasAnyFilter = Boolean(
    current.category || current.brand || current.priceMin || current.priceMax || current.rating,
  );

  return (
    <aside className="lg:sticky lg:top-20 self-start">
      <button
        className="lg:hidden btn-secondary w-full mb-3"
        onClick={() => setOpen((o) => !o)}
        type="button"
      >
        <FilterIcon className="w-4 h-4" />
        {open ? "Ẩn bộ lọc" : "Hiện bộ lọc"}
      </button>

      <div className={`${open ? "block" : "hidden"} lg:block space-y-5`}>
        {/* Active filter chips */}
        {hasAnyFilter && (
          <div className="card !p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">Đang lọc:</span>
              <Link href={pathname} className="text-xs text-rose-600 hover:underline">
                Xoá tất cả
              </Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {current.category && (
                <Chip label={current.category} onRemove={() => navigate({ category: undefined })} />
              )}
              {currentBrands.map((b) => (
                <Chip key={b} label={b} onRemove={() => toggleBrand(b)} />
              ))}
              {activeBucket && (
                <Chip
                  label={activeBucket.label}
                  onRemove={() => setPriceBucket(undefined, undefined)}
                />
              )}
              {current.rating && (
                <Chip
                  label={`${current.rating}★+`}
                  onRemove={() => navigate({ rating: undefined })}
                />
              )}
            </div>
          </div>
        )}

        <FilterGroup title="Danh mục">
          <button
            type="button"
            onClick={() => navigate({ category: undefined })}
            className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
              !current.category
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => navigate({ category: c })}
              className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
                current.category === c
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {c}
            </button>
          ))}
        </FilterGroup>

        <FilterGroup title="Khoảng giá">
          <button
            type="button"
            onClick={() => setPriceBucket(undefined, undefined)}
            className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
              !current.priceMin && !current.priceMax
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Tất cả mức giá
          </button>
          {PRICE_BUCKETS.map((b) => {
            const isActive =
              current.priceMin === String(b.min) && current.priceMax === String(b.max);
            return (
              <button
                key={b.key}
                type="button"
                onClick={() => setPriceBucket(b.min, b.max)}
                className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700 font-medium"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </FilterGroup>

        <FilterGroup title="Thương hiệu">
          <div className="max-h-56 overflow-y-auto scrollbar-thin pr-1">
            {brands.map((b) => (
              <label key={b} className="flex items-center gap-2 text-sm py-1 cursor-pointer hover:bg-slate-50 rounded px-2">
                <input
                  type="checkbox"
                  checked={currentBrands.includes(b)}
                  onChange={() => toggleBrand(b)}
                  className="rounded text-brand-500 focus:ring-brand-500"
                />
                <span className="text-slate-700">{b}</span>
              </label>
            ))}
          </div>
        </FilterGroup>

        <FilterGroup title="Đánh giá">
          <button
            type="button"
            onClick={() => navigate({ rating: undefined })}
            className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
              !current.rating
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Tất cả
          </button>
          {[5, 4, 3].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => navigate({ rating: String(r) })}
              className={`w-full text-left text-sm py-1.5 px-2 rounded-lg transition ${
                current.rating === String(r)
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              Từ {r}★ trở lên
            </button>
          ))}
        </FilterGroup>
      </div>
    </aside>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card !p-3">
      <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-2 px-1">
        {title}
      </h3>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-medium hover:bg-brand-100"
    >
      {label}
      <X className="w-3 h-3" />
    </button>
  );
}
