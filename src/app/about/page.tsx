import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, ShieldCheck, Heart, Award, Users, Microscope } from "lucide-react";
import { siteContent } from "@/data/siteContent";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description:
    "ViHealth.vn — câu chuyện thương hiệu, đội ngũ chuyên gia và sứ mệnh chăm sóc sức khoẻ người Việt bằng AI.",
};

const VALUES = [
  { icon: Heart, title: "Lấy người dùng làm trung tâm", desc: "Mọi tư vấn đều cá nhân hoá theo cơ thể, mục tiêu và lối sống thực tế của bạn." },
  { icon: ShieldCheck, title: "Minh bạch & An toàn", desc: "Sản phẩm chính hãng, có chứng nhận. AI luôn kèm cảnh báo và nguồn tin cậy." },
  { icon: Microscope, title: "Dựa trên khoa học", desc: "Tham chiếu hướng dẫn của Bộ Y tế Việt Nam, WHO và các nghiên cứu lâm sàng đã công bố." },
  { icon: Sparkles, title: "Đổi mới bằng AI", desc: "Claude AI giúp dân chủ hoá quyền tiếp cận tư vấn dinh dưỡng chất lượng cao cho mọi người." },
];

const TEAM = [
  { name: "BS. Nguyễn Minh Anh", role: "Cố vấn y khoa", bio: "10 năm kinh nghiệm dinh dưỡng lâm sàng. Tốt nghiệp ĐH Y Hà Nội." },
  { name: "DS. Trần Thu Hà", role: "Cố vấn dược", bio: "Dược sĩ lâm sàng, chuyên về TPCN và tương tác thuốc." },
  { name: "Phạm Quốc Việt", role: "Founder & CEO", bio: "10+ năm trong product. Tin rằng AI sẽ thay đổi cách người Việt chăm sóc sức khoẻ." },
];

const STATS = [
  { value: "50.000+", label: "Câu hỏi đã trả lời" },
  { value: "5.000+", label: "Khách hàng tin tưởng" },
  { value: "200+", label: "Sản phẩm chính hãng" },
  { value: "24/7", label: "AI tư vấn trực tuyến" },
];

export default function AboutPage() {
  const c = siteContent;
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-brand-light to-white">
        <div className="container-content py-12 lg:py-20 text-center">
          <span className="chip">
            <Sparkles className="w-3.5 h-3.5 mr-1" /> Về {c.companyName}
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900">
            Chăm sóc sức khoẻ người Việt
            <br />
            <span className="text-brand-500">bằng AI cá nhân hoá</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Chúng tôi tin rằng mỗi người xứng đáng có một &quot;chuyên gia dinh dưỡng riêng&quot; luôn sẵn sàng tư vấn —
            không phải đợi lịch khám, không phải lo chi phí. AI làm điều đó khả thi.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="container-content py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="card text-center">
              <div className="text-3xl font-bold text-brand-500">{s.value}</div>
              <div className="text-sm text-slate-600 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sứ mệnh */}
      <section className="container-content py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Sứ mệnh</h2>
            <p className="mt-3 text-slate-700 leading-relaxed">
              ViHealth.vn ra đời để xoá khoảng cách giữa người dùng phổ thông và kiến thức dinh dưỡng chất lượng cao.
              Mỗi cuộc trò chuyện với AI của chúng tôi là một bước nhỏ giúp bạn hiểu cơ thể mình tốt hơn và đưa ra
              quyết định lành mạnh hơn.
            </p>
            <p className="mt-3 text-slate-700 leading-relaxed">
              Chúng tôi không thay thế bác sĩ — chúng tôi là người bạn đồng hành 24/7 giúp bạn biết khi nào cần gặp
              bác sĩ và khi nào có thể tự cải thiện bằng dinh dưỡng và lối sống.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Tầm nhìn</h2>
            <p className="mt-3 text-slate-700 leading-relaxed">
              Đến 2030, ViHealth.vn trở thành nền tảng sức khoẻ AI hàng đầu Việt Nam — nơi 1 triệu người Việt nhận
              được tư vấn dinh dưỡng cá nhân hoá miễn phí mỗi ngày.
            </p>
            <p className="mt-3 text-slate-700 leading-relaxed">
              Chúng tôi tin một thế hệ Việt Nam khoẻ mạnh hơn bắt đầu từ những thay đổi nhỏ — và AI sẽ là chất xúc tác
              để hàng triệu thay đổi nhỏ ấy xảy ra cùng lúc.
            </p>
          </div>
        </div>
      </section>

      {/* Giá trị cốt lõi */}
      <section className="container-content py-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Giá trị cốt lõi</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card">
              <div className="w-10 h-10 rounded-xl bg-brand-light flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-brand-500" />
              </div>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="container-content py-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Đội ngũ chuyên gia</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEAM.map((p) => (
            <div key={p.name} className="card text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-200 to-accent-200 mx-auto flex items-center justify-center">
                <Users className="w-8 h-8 text-brand-700" />
              </div>
              <h3 className="font-semibold text-slate-900 mt-3">{p.name}</h3>
              <div className="text-sm text-brand-500 font-medium">{p.role}</div>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{p.bio}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chứng nhận */}
      <section className="container-content py-10">
        <div className="card flex flex-col md:flex-row items-center gap-6">
          <Award className="w-12 h-12 text-brand-500 shrink-0" />
          <div>
            <h3 className="font-semibold text-slate-900">Đăng ký kinh doanh & Chứng nhận</h3>
            <p className="text-sm text-slate-600 mt-1">
              Công ty TNHH ViHealth — Mã số thuế {c.contact.taxCode}. Sản phẩm trên website đều có giấy phép công bố
              của Cục An toàn Thực phẩm — Bộ Y tế Việt Nam.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-content py-10">
        <div className="rounded-2xl bg-gradient-to-r from-brand-500 to-accent-500 p-10 text-white text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">Bắt đầu hành trình sức khoẻ của bạn</h2>
          <p className="mt-2 text-white/90">Thử hỏi AI một câu, hoàn toàn miễn phí.</p>
          <Link href="/chat" className="btn-primary bg-white !text-brand-500 hover:bg-slate-50 mt-5 inline-flex">
            <Sparkles className="w-4 h-4" /> Bắt đầu trò chuyện
          </Link>
        </div>
      </section>
    </>
  );
}
