import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin, Clock, Facebook, Instagram, Youtube } from "lucide-react";
import { getSettings } from "@/lib/settingsStore";

export default async function Footer() {
  const c = await getSettings();
  const logoSrc = c.logoUrl ?? "/logo-icon.svg";
  const isCustomLogo = Boolean(c.logoUrl);
  return (
    <footer className="bg-slate-950 text-slate-300 mt-10">
      <div className="container-content py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2">
            {isCustomLogo ? (
              <Image
                src={logoSrc}
                alt={c.companyName}
                width={160}
                height={40}
                className="h-9 w-auto max-w-[160px] object-contain"
                unoptimized={logoSrc.endsWith(".svg")}
              />
            ) : (
              <>
                <Image src="/logo-icon.svg" alt="" width={36} height={36} />
                <div className="leading-tight">
                  <div className="font-extrabold text-brand-400 text-lg">{c.companyName.toLowerCase()}</div>
                  <div className="text-[9px] uppercase tracking-widest text-accent-400 font-semibold">
                    {c.slogan}
                  </div>
                </div>
              </>
            )}
          </Link>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            {c.tagline}
          </p>
          <div className="mt-4 flex gap-2">
            <a href={c.social.facebook} target="_blank" rel="noreferrer noopener" aria-label="Facebook"
               className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-500 flex items-center justify-center transition">
              <Facebook className="w-4 h-4" />
            </a>
            <a href={c.social.instagram} target="_blank" rel="noreferrer noopener" aria-label="Instagram"
               className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-500 flex items-center justify-center transition">
              <Instagram className="w-4 h-4" />
            </a>
            <a href={c.social.youtube} target="_blank" rel="noreferrer noopener" aria-label="YouTube"
               className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-brand-500 flex items-center justify-center transition">
              <Youtube className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Mua sắm</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/products" className="hover:text-brand-400">Tất cả sản phẩm</Link></li>
            <li><Link href="/products?featured=1" className="hover:text-brand-400">Sản phẩm nổi bật</Link></li>
            <li><Link href="/products?sale=1" className="hover:text-brand-400">Đang khuyến mãi</Link></li>
            <li><Link href="/blog" className="hover:text-brand-400">Kiến thức sức khoẻ</Link></li>
            <li><Link href="/chat" className="hover:text-brand-400">Hỏi AI tư vấn</Link></li>
            <li><Link href="/orders/track" className="hover:text-brand-400">Tra cứu đơn hàng</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Chính sách</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/policy/shipping" className="hover:text-brand-400">Chính sách vận chuyển</Link></li>
            <li><Link href="/policy/return" className="hover:text-brand-400">Đổi trả 30 ngày</Link></li>
            <li><Link href="/policy/payment" className="hover:text-brand-400">Phương thức thanh toán</Link></li>
            <li><Link href="/policy/privacy" className="hover:text-brand-400">Chính sách bảo mật</Link></li>
            <li><Link href="/policy/terms" className="hover:text-brand-400">Điều khoản sử dụng</Link></li>
            <li><Link href="/about" className="hover:text-brand-400">Về chúng tôi</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Liên hệ</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <Mail className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" />
              <a href={`mailto:${c.contact.email}`} className="hover:text-brand-400">{c.contact.email}</a>
            </li>
            <li className="flex items-start gap-2">
              <Phone className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" />
              <a href={`tel:${c.contact.phone.replace(/\s/g, "")}`} className="hover:text-brand-400">{c.contact.phone}</a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" />
              <span>{c.contact.address}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" />
              <span>{c.contact.hours}</span>
            </li>
          </ul>
          <Link href="/contact" className="inline-block mt-3 text-sm text-brand-400 hover:text-brand-300">
            Trang liên hệ →
          </Link>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container-content py-4 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-500">
          <div>© {new Date().getFullYear()} {c.companyName}. Mọi quyền được bảo lưu.</div>
          <div className="flex gap-3">
            <Link href="/policy/privacy" className="hover:text-brand-400">Bảo mật</Link>
            <Link href="/policy/terms" className="hover:text-brand-400">Điều khoản</Link>
            <span>·</span>
            <span>AI chỉ mang tính tham khảo, không thay thế bác sĩ.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
