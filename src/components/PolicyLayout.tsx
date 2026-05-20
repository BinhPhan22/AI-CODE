import Link from "next/link";

interface NavItem {
  href: string;
  label: string;
}

const POLICY_NAV: NavItem[] = [
  { href: "/policy/shipping", label: "Vận chuyển" },
  { href: "/policy/return", label: "Đổi trả 30 ngày" },
  { href: "/policy/payment", label: "Phương thức thanh toán" },
  { href: "/policy/privacy", label: "Chính sách bảo mật" },
  { href: "/policy/terms", label: "Điều khoản sử dụng" },
];

export default function PolicyLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-content py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
        <aside className="lg:sticky lg:top-20 self-start space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Chính sách
          </p>
          {POLICY_NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="block px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700"
            >
              {n.label}
            </Link>
          ))}
        </aside>

        <article className="prose max-w-none">
          <header className="not-prose mb-6">
            <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
            {updated && (
              <p className="text-sm text-slate-500 mt-1">Cập nhật lần cuối: {updated}</p>
            )}
          </header>
          <div className="text-slate-700 leading-relaxed space-y-4">{children}</div>
        </article>
      </div>
    </div>
  );
}
