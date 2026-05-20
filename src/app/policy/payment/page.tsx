import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { Banknote, QrCode, CreditCard, Wallet } from "lucide-react";
import { siteContent } from "@/data/siteContent";

export const metadata: Metadata = { title: "Phương thức thanh toán" };

export default function PaymentPolicyPage() {
  const c = siteContent;
  return (
    <PolicyLayout title="Phương thức thanh toán" updated="01/05/2026">
      <p>ViHealth.vn hỗ trợ 2 phương thức thanh toán chính, đều miễn phí giao dịch:</p>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
        <div className="card">
          <Banknote className="w-8 h-8 text-brand-500 mb-3" />
          <h3 className="font-semibold text-slate-900">1. COD — Thanh toán khi nhận hàng</h3>
          <p className="text-sm text-slate-600 mt-2">
            Bạn nhận hàng, kiểm tra ngoại quan, sau đó trả tiền mặt cho nhân viên giao hàng. An toàn nhất cho khách hàng mới.
          </p>
        </div>
        <div className="card">
          <QrCode className="w-8 h-8 text-brand-500 mb-3" />
          <h3 className="font-semibold text-slate-900">2. QR chuyển khoản (qua pay2s.vn)</h3>
          <p className="text-sm text-slate-600 mt-2">
            Hệ thống tự sinh mã QR có sẵn số tiền và nội dung. Bạn quét QR bằng app ngân hàng để chuyển khoản — tự động xác nhận trong 1 phút.
          </p>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-slate-900">Thông tin tài khoản ngân hàng</h2>
      <div className="not-prose card">
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-y-2 gap-x-4 text-sm">
          <dt className="text-slate-500">Ngân hàng</dt>
          <dd className="sm:col-span-2 font-medium text-slate-900">{c.bank.bankName} — {c.bank.bankBranch}</dd>
          <dt className="text-slate-500">Chủ tài khoản</dt>
          <dd className="sm:col-span-2 font-medium text-slate-900">{c.bank.accountName}</dd>
          <dt className="text-slate-500">Số tài khoản</dt>
          <dd className="sm:col-span-2 font-mono text-brand-500 text-base">{c.bank.accountNumber}</dd>
        </dl>
      </div>

      <h2 className="text-xl font-semibold text-slate-900">Quy trình thanh toán QR</h2>
      <ol className="list-decimal pl-5 space-y-2">
        <li>Tại trang thanh toán, chọn <strong>&quot;Chuyển khoản qua QR&quot;</strong>.</li>
        <li>Hệ thống <strong>tự sinh mã QR VietQR</strong> qua dịch vụ <a href="https://pay2s.vn" target="_blank" rel="noreferrer" className="text-brand-700 underline">pay2s.vn</a>, đã bao gồm số tiền và nội dung chuyển khoản (mã đơn hàng).</li>
        <li>Mở app ngân hàng của bạn (Vietcombank, BIDV, Techcombank...) hoặc Momo / ZaloPay → quét QR.</li>
        <li>Xác nhận chuyển khoản — <strong>không cần điền nội dung thủ công</strong>.</li>
        <li>Hệ thống tự động xác nhận đơn hàng trong vòng 1 – 2 phút và gửi email/SMS cho bạn.</li>
      </ol>

      <h2 className="text-xl font-semibold text-slate-900">Bảo mật giao dịch</h2>
      <p>ViHealth.vn không lưu trữ thông tin thẻ tín dụng/ghi nợ. Mọi giao dịch QR đều đi qua pay2s.vn — đối tác đã được cấp phép cung cấp dịch vụ trung gian thanh toán bởi Ngân hàng Nhà nước Việt Nam.</p>
      <p>Email xác nhận đơn hàng sẽ được gửi từ <strong>{c.contact.email}</strong>. Tuyệt đối không cung cấp mã OTP cho bất kỳ ai tự xưng là nhân viên ViHealth.</p>

      <h2 className="text-xl font-semibold text-slate-900">Hỗ trợ</h2>
      <p>Gặp sự cố thanh toán? Liên hệ hotline <a href="tel:19000000" className="text-brand-700 underline">{c.contact.phone}</a> hoặc email <a href={`mailto:${c.contact.supportEmail}`} className="text-brand-700 underline">{c.contact.supportEmail}</a>.</p>

      <div className="not-prose flex gap-3 mt-6 text-slate-400">
        <CreditCard className="w-6 h-6" />
        <Wallet className="w-6 h-6" />
      </div>
    </PolicyLayout>
  );
}
