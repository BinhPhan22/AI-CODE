import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kiến thức sức khoẻ",
  description:
    "Bài viết chuyên sâu về dinh dưỡng, sức khoẻ được hỗ trợ biên soạn bởi AI.",
};

const mockPosts = [
  {
    slug: "vitamin-d-mua-dong",
    title: "Bổ sung Vitamin D đúng cách trong mùa đông",
    excerpt:
      "Mùa đông ít nắng, cơ thể tổng hợp Vitamin D kém. Bài viết hướng dẫn liều bổ sung an toàn theo độ tuổi.",
    date: "10/05/2026",
    tags: ["Vitamin D", "Mùa đông"],
  },
  {
    slug: "omega-3-vs-dau-ca",
    title: "Omega-3 và dầu cá: khác nhau ở đâu?",
    excerpt:
      "Hiểu rõ EPA, DHA, ALA và cách chọn loại Omega-3 phù hợp với mục tiêu sức khoẻ của bạn.",
    date: "05/05/2026",
    tags: ["Omega-3", "Tim mạch"],
  },
  {
    slug: "mat-ngu-keo-dai",
    title: "Mất ngủ kéo dài: nguyên nhân và giải pháp tự nhiên",
    excerpt:
      "Magie, melatonin, ashwagandha — đâu là lựa chọn phù hợp? Khi nào cần gặp bác sĩ?",
    date: "28/04/2026",
    tags: ["Giấc ngủ", "Stress"],
  },
];

export default function BlogPage() {
  return (
    <div className="container-content py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Kiến thức sức khoẻ</h1>
        <p className="text-slate-600 mt-1">
          Bài viết chuyên sâu, được AI hỗ trợ biên soạn, kiểm duyệt nội dung trước khi xuất bản.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {mockPosts.map((p) => (
          <article key={p.slug} className="card hover:border-brand-300 transition">
            <div className="flex gap-2 flex-wrap mb-2">
              {p.tags.map((t) => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
            <h2 className="font-bold text-slate-900 leading-snug">
              <Link href={`/blog/${p.slug}`} className="hover:text-brand-700">
                {p.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-slate-600 line-clamp-3">{p.excerpt}</p>
            <div className="mt-3 text-xs text-slate-500">{p.date}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
