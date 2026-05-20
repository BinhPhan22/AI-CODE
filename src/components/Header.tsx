import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingCart, User, Menu, LogIn, Sparkles } from "lucide-react";
import CartBadge from "@/components/CartBadge";
import { getSettings } from "@/lib/settingsStore";
import { getCurrentCustomer } from "@/lib/customerAuth";

export default async function Header() {
  const [settings, customer] = await Promise.all([getSettings(), getCurrentCustomer()]);
  const logoSrc = settings.logoUrl ?? "/logo-icon.svg";
  const isCustomLogo = Boolean(settings.logoUrl);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-100">
      <div className="container-content flex items-center gap-4 h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          {isCustomLogo ? (
            <Image
              src={logoSrc}
              alt={settings.companyName}
              width={180}
              height={48}
              priority
              className="h-10 w-auto max-w-[180px] object-contain"
              unoptimized={logoSrc.endsWith(".svg")}
            />
          ) : (
            <>
              <Image src="/logo-icon.svg" alt="" width={40} height={40} priority />
              <div className="leading-tight hidden sm:block">
                <div className="font-extrabold text-brand-500 text-lg">{settings.companyName.toLowerCase()}</div>
                <div className="text-[9px] uppercase tracking-widest text-accent-500 font-semibold">
                  {settings.slogan}
                </div>
              </div>
            </>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-slate-700 ml-2">
          <Link href="/products" className="px-3 py-2 rounded-lg hover:text-brand-700 hover:bg-brand-50">Sản phẩm</Link>
          <Link href="/chat" className="px-3 py-2 rounded-lg hover:text-brand-700 hover:bg-brand-50 inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Hỏi AI
          </Link>
          <Link href="/blog" className="px-3 py-2 rounded-lg hover:text-brand-700 hover:bg-brand-50">Kiến thức</Link>
          <Link href="/about" className="px-3 py-2 rounded-lg hover:text-brand-700 hover:bg-brand-50">Về chúng tôi</Link>
          <Link href="/contact" className="px-3 py-2 rounded-lg hover:text-brand-700 hover:bg-brand-50">Liên hệ</Link>
        </nav>

        {/* Search — submit GET tới /products?q=... */}
        <form action="/products" method="get" className="flex-1 max-w-md hidden md:block ml-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              name="q"
              placeholder="Tìm sản phẩm..."
              className="input pl-9 py-2"
            />
          </div>
        </form>

        <div className="flex items-center gap-1 ml-auto">
          <button className="lg:hidden p-2.5 rounded-lg hover:bg-brand-50 text-slate-700" aria-label="Menu">
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/cart" className="relative p-2.5 rounded-lg hover:bg-brand-50 text-slate-700" aria-label="Giỏ hàng">
            <ShoppingCart className="w-5 h-5" />
            <CartBadge />
          </Link>

          {customer ? (
            <Link
              href="/account"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-brand-50 transition"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold">
                {customer.fullName.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline text-sm font-medium text-slate-700 max-w-[120px] truncate">
                {customer.fullName.split(" ").slice(-1)[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/account/login"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-brand-700 hover:bg-brand-50"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
