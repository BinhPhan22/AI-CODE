import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentCustomer } from "@/lib/customerAuth";
import CustomerAuthForm from "@/components/CustomerAuthForm";

export const metadata: Metadata = { title: "Đăng nhập" };
export const dynamic = "force-dynamic";

export default async function CustomerLoginPage() {
  const me = await getCurrentCustomer();
  if (me) redirect("/account");
  return (
    <div className="container-content py-12 max-w-md">
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Đăng nhập</h1>
        <p className="text-slate-600 mt-2">Để xem lịch sử mua hàng và nhận tư vấn cá nhân hoá</p>
      </header>

      <CustomerAuthForm mode="login" />

      <div className="text-center mt-4 text-sm text-slate-600">
        Chưa có tài khoản?{" "}
        <Link href="/account/signup" className="text-brand-500 font-medium hover:underline">
          Đăng ký miễn phí
        </Link>
      </div>

      <div className="text-center mt-3">
        <Link href="/" className="text-xs text-slate-500 hover:underline">
          ← Tiếp tục mua sắm không cần đăng nhập
        </Link>
      </div>
    </div>
  );
}
