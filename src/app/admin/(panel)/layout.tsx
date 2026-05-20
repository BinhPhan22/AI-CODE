import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Receipt,
  FileText,
  BookOpen,
  Settings,
  ExternalLink,
  Users,
  ShieldCheck,
  Building2,
  BarChart3,
  MessageSquare,
} from "lucide-react";
import AdminLogoutButton from "@/components/AdminLogoutButton";
import { getCurrentUser, ROLE_LABELS } from "@/lib/adminAuth";

const NAV = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/reports", label: "Báo cáo doanh thu", icon: BarChart3 },
  { href: "/admin/products", label: "Sản phẩm", icon: Package },
  { href: "/admin/suppliers", label: "Nhà cung cấp", icon: Building2 },
  { href: "/admin/orders", label: "Đơn hàng", icon: Receipt },
  { href: "/admin/chats", label: "Lịch sử chat AI", icon: MessageSquare },
  { href: "/admin/content", label: "Nội dung trang", icon: FileText },
  { href: "/admin/knowledge", label: "Kho kiến thức AI", icon: BookOpen },
  { href: "/admin/users", label: "Tài khoản admin", icon: Users, requireSuper: true },
  { href: "/admin/settings", label: "Cài đặt", icon: Settings },
];

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getCurrentUser();
  if (!me) redirect("/admin/login");
  const visibleNav = NAV.filter((n) => !n.requireSuper || me.role === "super_admin");
  return (
    <div className="bg-slate-50">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] min-h-[calc(100vh-128px)]">
        <aside className="bg-slate-900 text-slate-300">
          <div className="p-4 border-b border-slate-800">
            <Link href="/admin" className="flex items-center gap-2">
              <Image src="/logo-icon.svg" alt="" width={32} height={32} />
              <div className="leading-tight">
                <div className="font-extrabold text-white">vihealth.vn</div>
                <div className="text-[10px] uppercase tracking-widest text-brand-400">Admin</div>
              </div>
            </Link>
          </div>
          <nav className="p-3 space-y-1">
            {visibleNav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition"
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Current user */}
          <div className="p-3 mt-3 border-t border-slate-800">
            <div className="px-3 py-2 rounded-lg bg-slate-800/50">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-400" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-white truncate">{me.fullName}</div>
                  <div className="text-[10px] uppercase tracking-wider text-brand-400">
                    {ROLE_LABELS[me.role]}
                  </div>
                </div>
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-1 truncate">@{me.username}</div>
            </div>
          </div>

          <div className="p-3 mt-1 space-y-1">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition"
            >
              <ExternalLink className="w-4 h-4" />
              Xem website
            </Link>
            <AdminLogoutButton />
          </div>
        </aside>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
