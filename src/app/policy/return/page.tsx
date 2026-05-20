import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";

export const metadata: Metadata = { title: "Chính sách đổi trả" };

export default function ReturnPolicyPage() {
  return (
    <PolicyLayout title="Chính sách đổi trả 30 ngày" updated="01/05/2026">
      <h2 className="text-xl font-semibold text-slate-900">1. Cam kết</h2>
      <p>ViHealth.vn cam kết <strong>hoàn tiền 100%</strong> hoặc đổi sản phẩm trong vòng <strong>30 ngày</strong> kể từ ngày nhận hàng, không cần lý do, áp dụng cho sản phẩm còn nguyên seal niêm phong.</p>

      <h2 className="text-xl font-semibold text-slate-900">2. Điều kiện đổi trả</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Sản phẩm còn nguyên tem niêm phong nhà sản xuất, chưa qua sử dụng.</li>
        <li>Đầy đủ hộp, tờ hướng dẫn, phụ kiện đi kèm (nếu có).</li>
        <li>Hạn sử dụng còn ít nhất 6 tháng tại thời điểm hoàn trả.</li>
        <li>Có hoá đơn / mã đơn hàng từ ViHealth.vn.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">3. Trường hợp được đổi trả miễn phí</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Giao sai sản phẩm so với đơn đặt hàng.</li>
        <li>Sản phẩm hư hỏng, móp méo do vận chuyển.</li>
        <li>Sản phẩm hết hạn hoặc gần hết hạn (&lt; 3 tháng) tại thời điểm giao.</li>
        <li>Sản phẩm có dấu hiệu giả, không đảm bảo nguồn gốc.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">4. Quy trình đổi trả</h2>
      <ol className="list-decimal pl-5 space-y-2">
        <li><strong>Liên hệ</strong> hotline <a href="tel:19000000" className="text-brand-700 underline">1900 0000</a> hoặc email <a href="mailto:support@vihealth.vn" className="text-brand-700 underline">support@vihealth.vn</a> trong vòng 30 ngày.</li>
        <li><strong>Cung cấp</strong> mã đơn hàng + ảnh sản phẩm (nếu hư hỏng) + lý do đổi trả.</li>
        <li><strong>Xác nhận</strong> trong 24 giờ làm việc, đội ngũ ViHealth sẽ phản hồi và hướng dẫn cách gửi lại hàng.</li>
        <li><strong>Gửi lại hàng</strong> qua bưu cục hoặc đối tác vận chuyển — ViHealth chịu phí nếu lý do từ phía chúng tôi.</li>
        <li><strong>Hoàn tiền</strong> trong 5 – 7 ngày làm việc qua phương thức bạn đã thanh toán.</li>
      </ol>

      <h2 className="text-xl font-semibold text-slate-900">5. Không áp dụng đổi trả</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Sản phẩm đã mở seal, đã sử dụng (trừ trường hợp lỗi từ nhà sản xuất).</li>
        <li>Sản phẩm bị hư hỏng do bảo quản sai hướng dẫn.</li>
        <li>Sản phẩm cá nhân hoá theo yêu cầu (mua theo đơn riêng).</li>
        <li>Quá 30 ngày kể từ ngày nhận hàng.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">6. Phương thức hoàn tiền</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Thanh toán COD:</strong> hoàn tiền qua chuyển khoản ngân hàng.</li>
        <li><strong>Chuyển khoản / QR pay2s:</strong> hoàn về tài khoản ngân hàng gốc.</li>
        <li><strong>VNPay / Momo:</strong> hoàn về phương thức ban đầu, thời gian theo quy định của cổng thanh toán.</li>
      </ul>
    </PolicyLayout>
  );
}
