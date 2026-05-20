import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck } from "lucide-react";
import AIChat from "@/components/AIChat";
import ProductCard from "@/components/ProductCard";
import SuggestedProducts from "@/components/SuggestedProducts";
import HealthDisclaimer from "@/components/HealthDisclaimer";
import { listProducts } from "@/lib/productStore";
import { siteContent } from "@/data/siteContent";

const ICONS = { Sparkles, ShieldCheck, Truck } as const;

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const c = siteContent;
  const all = await listProducts();
  const featured = all.slice(0, 8);
  // Auto-extract toàn bộ category từ catalog hiện có
  const allCategories = Array.from(new Set(all.map((p) => p.category)));

  return (
    <>
      {/* ===== Hero — banner gradient, AI chat trung tâm ===== */}
      <section className="bg-gradient-to-b from-brand-light to-white">
        <div className="container-content py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Gợi ý trái — tự update theo hội thoại AI */}
            <aside className="hidden lg:block lg:col-span-3">
              <SuggestedProducts side="left" limit={2} />
            </aside>

            {/* Chat trung tâm */}
            <div className="lg:col-span-6">
              <div className="text-center mb-6">
                <span className="chip">
                  <Sparkles className="w-3.5 h-3.5 mr-1" />
                  {c.hero.eyebrow}
                </span>
                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
                  {c.hero.titleLine1}
                  <br />
                  <span className="text-brand-500">{c.hero.titleLine2}</span>
                </h1>
                <p className="mt-3 text-slate-600 max-w-xl mx-auto">
                  {c.hero.description}
                </p>
              </div>

              <AIChat />

              <p className="text-center text-xs text-slate-500 mt-3">
                Bằng cách sử dụng, bạn đồng ý rằng AI chỉ mang tính tham khảo và{" "}
                <span className="text-brand-700 font-medium">
                  không thay thế bác sĩ
                </span>
                .
              </p>
            </div>

            {/* Gợi ý phải — tự update theo hội thoại AI */}
            <aside className="hidden lg:block lg:col-span-3">
              <SuggestedProducts side="right" limit={2} />
            </aside>
          </div>
        </div>
      </section>

      {/* ===== Lợi ích nhanh ===== */}
      <section className="container-content py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {c.benefits.map(({ icon, title, desc }) => {
            const Icon = ICONS[icon as keyof typeof ICONS] ?? Sparkles;
            return (
              <div key={title} className="card flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-brand-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Danh mục nhanh ===== */}
      <section className="container-content py-6">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Danh mục</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {allCategories.map((cat) => (
            <Link
              key={cat}
              href={`/products?category=${encodeURIComponent(cat)}`}
              className="card hover:border-brand-300 hover:bg-brand-50 transition text-center"
            >
              <span className="text-sm font-medium text-slate-700">{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Sản phẩm nổi bật ===== */}
      <section className="container-content py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-2xl font-bold text-slate-900">Sản phẩm nổi bật</h2>
          <Link
            href="/products"
            className="text-sm font-medium text-brand-700 hover:text-brand-800 inline-flex items-center gap-1"
          >
            Xem tất cả <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* ===== CTA Newsletter / Cộng đồng ===== */}
      <section className="container-content py-10">
        <div className="rounded-2xl bg-gradient-to-r from-brand-500 to-accent-500 p-8 sm:p-12 text-white text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Nhận tư vấn sức khoẻ qua email
          </h2>
          <p className="mt-2 text-white/90 max-w-xl mx-auto">
            Đăng ký để nhận bài viết chuyên gia, ưu đãi sản phẩm và lời khuyên dinh dưỡng phù hợp với bạn.
          </p>
          <form className="mt-5 flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
            <input
              type="email"
              required
              placeholder="Email của bạn"
              className="input flex-1 text-slate-900"
            />
            <button type="submit" className="btn-primary bg-white !text-brand-500 hover:bg-slate-50">
              Đăng ký
            </button>
          </form>
        </div>
      </section>

      {/* ===== Disclaimer ===== */}
      <section className="container-content pb-10">
        <HealthDisclaimer />
      </section>
    </>
  );
}
