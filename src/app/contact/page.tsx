import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock, Facebook, Instagram, MessageCircle } from "lucide-react";
import { siteContent } from "@/data/siteContent";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Liên hệ ViHealth.vn — hotline, email, địa chỉ và form gửi tin nhắn.",
};

export default function ContactPage() {
  const c = siteContent;
  return (
    <div className="container-content py-10">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Liên hệ với chúng tôi</h1>
        <p className="mt-3 text-slate-600">
          Có câu hỏi về sản phẩm, đơn hàng hay hợp tác? Đội ngũ ViHealth luôn sẵn sàng hỗ trợ bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        {/* Form */}
        <div className="card">
          <h2 className="text-xl font-semibold text-slate-900 mb-1">Gửi tin nhắn</h2>
          <p className="text-sm text-slate-600 mb-5">Chúng tôi sẽ phản hồi trong vòng 24 giờ làm việc.</p>
          <ContactForm />
        </div>

        {/* Info */}
        <aside className="space-y-4">
          <div className="card space-y-4">
            <h2 className="font-semibold text-slate-900">Thông tin liên hệ</h2>

            <InfoRow icon={<Mail className="w-4 h-4 text-brand-500" />} label="Email chung">
              <a href={`mailto:${c.contact.email}`} className="hover:text-brand-700">
                {c.contact.email}
              </a>
            </InfoRow>
            <InfoRow icon={<Mail className="w-4 h-4 text-brand-500" />} label="Hỗ trợ khách hàng">
              <a href={`mailto:${c.contact.supportEmail}`} className="hover:text-brand-700">
                {c.contact.supportEmail}
              </a>
            </InfoRow>
            <InfoRow icon={<Mail className="w-4 h-4 text-brand-500" />} label="Bán hàng / Hợp tác">
              <a href={`mailto:${c.contact.salesEmail}`} className="hover:text-brand-700">
                {c.contact.salesEmail}
              </a>
            </InfoRow>
            <InfoRow icon={<Phone className="w-4 h-4 text-brand-500" />} label="Hotline">
              <a href={`tel:${c.contact.phone.replace(/\s/g, "")}`} className="hover:text-brand-700">
                {c.contact.phone}
              </a>
            </InfoRow>
            <InfoRow icon={<Phone className="w-4 h-4 text-brand-500" />} label="Tư vấn nhanh (Zalo)">
              <a href={`tel:${c.contact.hotline.replace(/\s/g, "")}`} className="hover:text-brand-700">
                {c.contact.hotline}
              </a>
            </InfoRow>
            <InfoRow icon={<MapPin className="w-4 h-4 text-brand-500" />} label="Văn phòng">
              {c.contact.address}
            </InfoRow>
            <InfoRow icon={<Clock className="w-4 h-4 text-brand-500" />} label="Giờ làm việc">
              {c.contact.hours}
            </InfoRow>
          </div>

          <div className="card">
            <h2 className="font-semibold text-slate-900 mb-3">Theo dõi chúng tôi</h2>
            <div className="flex flex-wrap gap-2">
              <SocialLink href={c.social.facebook} label="Facebook" icon={<Facebook className="w-4 h-4" />} />
              <SocialLink href={c.social.instagram} label="Instagram" icon={<Instagram className="w-4 h-4" />} />
              <SocialLink href={c.social.zalo} label="Zalo" icon={<MessageCircle className="w-4 h-4" />} />
            </div>
          </div>

          <div className="card bg-brand-light border-brand-200">
            <h2 className="font-semibold text-slate-900 mb-1">Cần tư vấn ngay?</h2>
            <p className="text-sm text-slate-700">
              AI ViHealth có thể trả lời câu hỏi dinh dưỡng và sức khoẻ tức thì, 24/7.
            </p>
            <a href="/chat" className="btn-primary mt-3 w-full">Hỏi AI ngay</a>
          </div>
        </aside>
      </div>

      {/* Map placeholder */}
      <div className="mt-10 rounded-2xl overflow-hidden border border-slate-200 aspect-[21/9] bg-slate-100 flex items-center justify-center text-slate-400">
        <div className="text-center px-4">
          <MapPin className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">Vị trí văn phòng — gắn Google Maps embed tại đây</p>
          <p className="text-xs mt-1">{c.contact.address}</p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-lg bg-brand-light flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="text-sm">
        <div className="text-xs text-slate-500">{label}</div>
        <div className="text-slate-900 font-medium">{children}</div>
      </div>
    </div>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:border-brand-300 hover:bg-brand-50 text-sm text-slate-700"
    >
      {icon} {label}
    </a>
  );
}
