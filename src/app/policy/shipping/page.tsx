import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";

export const metadata: Metadata = { title: "Chính sách vận chuyển" };

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout title="Chính sách vận chuyển" updated="01/05/2026">
      <h2 className="text-xl font-semibold text-slate-900">1. Phạm vi giao hàng</h2>
      <p>ViHealth.vn giao hàng trên toàn quốc thông qua đối tác vận chuyển uy tín (Giao hàng Nhanh, J&amp;T, Viettel Post). Một số khu vực đặc biệt (đảo, vùng sâu vùng xa) có thể phát sinh phụ phí — chúng tôi sẽ thông báo trước khi xác nhận đơn.</p>

      <h2 className="text-xl font-semibold text-slate-900">2. Thời gian giao hàng</h2>
      <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
        <thead className="bg-slate-50">
          <tr>
            <th className="text-left p-3">Khu vực</th>
            <th className="text-left p-3">Thời gian dự kiến</th>
            <th className="text-left p-3">Phí</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <tr><td className="p-3">Nội thành Hà Nội / TP.HCM</td><td className="p-3">2 – 4 giờ (giao nhanh) hoặc trong ngày</td><td className="p-3">25.000 ₫ – 35.000 ₫</td></tr>
          <tr><td className="p-3">Ngoại thành Hà Nội / TP.HCM</td><td className="p-3">1 – 2 ngày làm việc</td><td className="p-3">30.000 ₫</td></tr>
          <tr><td className="p-3">Các tỉnh đồng bằng</td><td className="p-3">2 – 3 ngày làm việc</td><td className="p-3">35.000 ₫</td></tr>
          <tr><td className="p-3">Vùng sâu, vùng xa</td><td className="p-3">3 – 5 ngày làm việc</td><td className="p-3">45.000 ₫ – 80.000 ₫</td></tr>
        </tbody>
      </table>

      <h2 className="text-xl font-semibold text-slate-900">3. Miễn phí vận chuyển</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Đơn hàng từ <strong>500.000 ₫</strong> — miễn phí toàn quốc.</li>
        <li>Khách hàng thân thiết (đã mua ≥ 5 đơn) — miễn phí mọi đơn nội thành.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">4. Theo dõi đơn hàng</h2>
      <p>Sau khi đơn được xác nhận, bạn nhận được email và SMS có mã vận đơn. Bạn có thể tra cứu trực tiếp trên website đối tác vận chuyển hoặc trong mục <em>&quot;Tài khoản → Đơn hàng&quot;</em> tại ViHealth.vn.</p>

      <h2 className="text-xl font-semibold text-slate-900">5. Kiểm tra hàng khi nhận</h2>
      <p>Bạn được phép mở hộp kiểm tra ngoại quan sản phẩm (tem niêm phong, hạn dùng, số lượng) trước khi thanh toán đối với đơn COD. Nếu sản phẩm bị hư hỏng do vận chuyển, vui lòng từ chối nhận hàng và liên hệ hotline để được hỗ trợ.</p>

      <h2 className="text-xl font-semibold text-slate-900">6. Trường hợp giao không thành công</h2>
      <p>Đối tác vận chuyển sẽ giao lại tối đa 3 lần. Sau 3 lần không liên lạc được hoặc khách hàng không nhận, đơn sẽ được hoàn về kho ViHealth và đơn hàng bị huỷ.</p>
    </PolicyLayout>
  );
}
