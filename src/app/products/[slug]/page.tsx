import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Sparkles, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { getProductBySlug, mockProducts } from "@/data/mockProducts";
import { formatVnd, discountPercent } from "@/lib/utils";
import HealthDisclaimer from "@/components/HealthDisclaimer";
import ProductCard from "@/components/ProductCard";
import AddToCartButton from "@/components/AddToCartButton";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProductBySlug(params.slug);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  return {
    title: product.name,
    description: product.shortDesc,
    openGraph: {
      title: product.name,
      description: product.shortDesc,
      images: [product.thumbnail],
    },
  };
}

export function generateStaticParams() {
  return mockProducts.map((p) => ({ slug: p.slug }));
}

export default function ProductDetailPage({ params }: Props) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  const discount = discountPercent(product.priceVnd, product.compareAtVnd);
  const related = mockProducts
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .slice(0, 4);

  return (
    <div className="container-content py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-4">
        <Link href="/" className="hover:text-brand-700">Trang chủ</Link>
        {" / "}
        <Link href="/products" className="hover:text-brand-700">Sản phẩm</Link>
        {" / "}
        <span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Hình ảnh */}
        <div className="space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50">
            <Image
              src={product.images[0] ?? product.thumbnail}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {discount > 0 && (
              <span className="absolute top-3 left-3 chip bg-rose-500 text-white text-sm">
                -{discount}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((img, i) => (
                <div
                  key={i}
                  className="relative aspect-square rounded-xl overflow-hidden bg-slate-50 border border-slate-200"
                >
                  <Image src={img} alt="" fill sizes="120px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Thông tin */}
        <div>
          <p className="text-sm text-slate-500">{product.brand}</p>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 mt-1">
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mt-3 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-slate-900">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">{product.reviewCount} đánh giá</span>
          </div>

          {/* Giá */}
          <div className="flex items-baseline gap-3 mt-5">
            <span className="text-3xl font-bold text-brand-dark">
              {formatVnd(product.priceVnd)}
            </span>
            {product.compareAtVnd && (
              <span className="text-slate-400 line-through text-lg">
                {formatVnd(product.compareAtVnd)}
              </span>
            )}
          </div>

          <p className="mt-4 text-slate-700 leading-relaxed">{product.shortDesc}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mt-4">
            {product.tags.map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>

          {/* Quantity + Buy */}
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <AddToCartButton
              product={{
                slug: product.slug,
                name: product.name,
                priceVnd: product.priceVnd,
                thumbnail: product.thumbnail,
              }}
              className="flex-1 min-w-[180px]"
            />
            <AddToCartButton
              product={{
                slug: product.slug,
                name: product.name,
                priceVnd: product.priceVnd,
                thumbnail: product.thumbnail,
              }}
              variant="secondary"
              buyNow
              className="flex-1 min-w-[180px]"
            />
          </div>

          {/* Lợi ích */}
          <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <li className="flex items-center gap-2 text-slate-700">
              <Truck className="w-4 h-4 text-brand-600" />
              Giao 2h nội thành
            </li>
            <li className="flex items-center gap-2 text-slate-700">
              <RotateCcw className="w-4 h-4 text-brand-600" />
              Đổi trả 30 ngày
            </li>
            <li className="flex items-center gap-2 text-slate-700">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              Chính hãng 100%
            </li>
          </ul>

          {/* Nhận xét AI */}
          <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50 p-4">
            <div className="flex items-center gap-2 text-brand-dark font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              Nhận xét của AI
            </div>
            <p className="mt-2 text-sm text-slate-800 leading-relaxed">
              {product.aiSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Chi tiết sản phẩm */}
      <section className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DetailBlock title="Mô tả">{product.description}</DetailBlock>
        <DetailBlock title="Thành phần">{product.ingredients}</DetailBlock>
        <DetailBlock title="Hướng dẫn dùng">{product.usage}</DetailBlock>
      </section>

      <section className="mt-6">
        <DetailBlock title="Cảnh báo & Lưu ý">{product.warnings}</DetailBlock>
      </section>

      {/* Đánh giá khách hàng (placeholder) */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Đánh giá khách hàng</h2>
        <div className="card">
          <p className="text-sm text-slate-500">
            Chưa có đánh giá hiển thị. Khi kết nối database, đánh giá sẽ load từ bảng Review.
          </p>
        </div>
      </section>

      {/* Sản phẩm liên quan */}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Sản phẩm liên quan</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <div className="mt-10">
        <HealthDisclaimer />
      </div>
    </div>
  );
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{children}</p>
    </div>
  );
}
