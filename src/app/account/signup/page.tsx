import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentCustomer } from "@/lib/customerAuth";
import CustomerAuthForm from "@/components/CustomerAuthForm";
import { Sparkles, Heart, ShieldCheck } from "lucide-react";

export const metadata: Metadata = { title: "Đăng ký" };
export const dynamic = "force-dynamic";

export default async function CustomerSignupPage() {
  const me = await getCurrentCustomer();
  if (me) redirect("/account");
  return (
    <div className="container-content py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto items-start">
        {/* Form */}
        <div>
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900">Tạo tài khoản</h1>
            <p className="text-slate-600 mt-2">Chỉ cần 30 giây — không có phí ẩn.</p>
          </header>

          <CustomerAuthForm mode="signup" />

          <div className="text-center mt-4 text-sm text-slate-600">
            Đã có tài khoản?{" "}
            <Link href="/account/login" className="text-brand-500 font-medium hover:underline">
              Đăng nhập
            </Link>
          </div>
        </div>

        {/* Benefits */}
        <aside className="card bg-gradient-to-br from-brand-50 to-accent-50 border-brand-100">
          <h2 className="font-bold text-slate-900 text-lg mb-4">
            Tại sao bạn nên tạo tài khoản?
          </h2>
          <ul className="space-y-4">
            <li className="flex gap-3">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-brand-500" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">AI tư vấn cá nhân hoá</h3>
                <p className="text-sm text-slate-600">
                  AI sẽ nhớ tuổi, mục tiêu, dị ứng của bạn để đưa lời khuyên chính xác hơn.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 text-rose-500" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Lịch sử đơn hàng đầy đủ</h3>
                <p className="text-sm text-slate-600">
                  Xem lại sản phẩm đã mua, tự động điền địa chỉ giao, mua lại nhanh.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">An toàn, không spam</h3>
                <p className="text-sm text-slate-600">
                  Chúng tôi không bán dữ liệu. Email chỉ dùng để xác nhận đơn và bài viết bạn chủ động đăng ký.
                </p>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
