import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { cn, formatVnd, discountPercent } from "@/lib/utils";
import type { MockProduct } from "@/data/mockProducts";

interface Props {
  product: MockProduct;
  compact?: boolean;
}

export default function ProductCard({ product, compact = false }: Props) {
  const discount = discountPercent(product.priceVnd, product.compareAtVnd);

  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn(
        "group block rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-brand-300 hover:shadow-sm transition",
      )}
    >
      <div
        className={cn(
          "relative bg-slate-50",
          compact ? "aspect-square" : "aspect-square",
        )}
      >
        <Image
          src={product.thumbnail}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 chip bg-rose-500 text-white">
            -{discount}%
          </span>
        )}
      </div>
      <div className={cn(compact ? "p-3" : "p-4")}>
        <div className={cn("text-[11px] text-slate-500 mb-1", compact && "hidden")}>
          {product.brand}
        </div>
        <h3
          className={cn(
            "font-medium text-slate-900 line-clamp-2",
            compact ? "text-sm" : "text-sm",
          )}
        >
          {product.name}
        </h3>

        <div className={cn("flex items-center gap-1 mt-2 text-xs text-slate-600", compact && "hidden")}>
          <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-slate-400">({product.reviewCount})</span>
        </div>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold text-brand-dark">
            {formatVnd(product.priceVnd)}
          </span>
          {product.compareAtVnd && (
            <span className="text-xs text-slate-400 line-through">
              {formatVnd(product.compareAtVnd)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
