import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { siteContent } from "@/data/siteContent";

export const metadata: Metadata = { title: "Chính sách bảo mật" };

export default function PrivacyPolicyPage() {
  const c = siteContent;
  return (
    <PolicyLayout title="Chính sách bảo mật" updated="01/05/2026">
      <p>ViHealth.vn cam kết bảo vệ dữ liệu cá nhân và quyền riêng tư của bạn. Chính sách này giải thích chúng tôi thu thập gì, dùng để làm gì và bạn có những quyền nào.</p>

      <h2 className="text-xl font-semibold text-slate-900">1. Dữ liệu chúng tôi thu thập</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Thông tin tài khoản:</strong> họ tên, email, số điện thoại, mật khẩu (đã mã hoá).</li>
        <li><strong>Thông tin đơn hàng:</strong> sản phẩm, địa chỉ giao, phương thức thanh toán.</li>
        <li><strong>Hồ sơ sức khoẻ (tự nguyện):</strong> tuổi, giới, cân nặng, mục tiêu, dị ứng, bệnh nền.</li>
        <li><strong>Cuộc trò chuyện với AI:</strong> nội dung câu hỏi và câu trả lời được lưu lại để (a) cải thiện chất lượng tư vấn, (b) hỗ trợ chăm sóc khách hàng khi bạn liên hệ, (c) phân tích nội bộ để gợi ý sản phẩm phù hợp hơn. Chỉ nhân viên được phân quyền mới được truy cập, theo NĐ 13/2023.</li>
        <li><strong>Cookie & analytics:</strong> hành vi sử dụng website (qua Google Analytics 4).</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">2. Mục đích sử dụng</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Cung cấp dịch vụ tư vấn AI và xử lý đơn hàng.</li>
        <li>Cá nhân hoá lời khuyên dinh dưỡng theo hồ sơ sức khoẻ.</li>
        <li>Gửi thông báo đơn hàng, khuyến mãi (nếu bạn đồng ý).</li>
        <li>Cải thiện chất lượng AI và sản phẩm.</li>
        <li>Tuân thủ nghĩa vụ pháp lý.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">3. Chia sẻ với bên thứ ba</h2>
      <p>Chúng tôi <strong>không bán</strong> dữ liệu cá nhân của bạn. Dữ liệu chỉ được chia sẻ với:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Anthropic (Claude API):</strong> để xử lý nội dung trò chuyện. Anthropic tuân thủ chính sách bảo mật riêng — bạn có thể đọc tại <a href="https://www.anthropic.com/privacy" target="_blank" rel="noreferrer" className="text-brand-700 underline">anthropic.com/privacy</a>.</li>
        <li><strong>pay2s.vn:</strong> để xử lý thanh toán QR.</li>
        <li><strong>Đối tác vận chuyển:</strong> tên, địa chỉ, số điện thoại để giao hàng.</li>
        <li><strong>Cơ quan nhà nước có thẩm quyền:</strong> khi có yêu cầu hợp pháp.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">4. Bảo mật dữ liệu</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Mật khẩu được mã hoá bằng thuật toán hash (bcrypt).</li>
        <li>Kết nối HTTPS toàn site.</li>
        <li>Database được backup định kỳ và mã hoá khi nghỉ.</li>
        <li>Chỉ nhân viên được phân quyền mới truy cập dữ liệu khi cần thiết.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">5. Quyền của bạn</h2>
      <p>Theo Nghị định 13/2023/NĐ-CP của Chính phủ Việt Nam về bảo vệ dữ liệu cá nhân, bạn có quyền:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Yêu cầu xem, sửa hoặc xoá dữ liệu cá nhân của bạn.</li>
        <li>Yêu cầu chúng tôi ngừng xử lý dữ liệu cho mục đích marketing.</li>
        <li>Rút lại sự đồng ý đã cấp trước đó.</li>
        <li>Khiếu nại với cơ quan có thẩm quyền nếu cho rằng quyền của bạn bị vi phạm.</li>
      </ul>
      <p>Để thực hiện các quyền trên, vui lòng email <a href={`mailto:${c.contact.email}`} className="text-brand-700 underline">{c.contact.email}</a>.</p>

      <h2 className="text-xl font-semibold text-slate-900">6. Cookie</h2>
      <p>Website sử dụng cookie để ghi nhớ giỏ hàng, đăng nhập và đo lường analytics. Bạn có thể tắt cookie qua cài đặt trình duyệt, tuy nhiên một số tính năng có thể không hoạt động đầy đủ.</p>

      <h2 className="text-xl font-semibold text-slate-900">7. Thay đổi chính sách</h2>
      <p>Chúng tôi có thể cập nhật chính sách này. Phiên bản mới nhất luôn được hiển thị tại trang này với ngày cập nhật rõ ràng.</p>

      <h2 className="text-xl font-semibold text-slate-900">8. Liên hệ</h2>
      <p>Mọi câu hỏi về chính sách bảo mật, vui lòng liên hệ:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Email: <a href={`mailto:${c.contact.email}`} className="text-brand-700 underline">{c.contact.email}</a></li>
        <li>Hotline: {c.contact.phone}</li>
        <li>Địa chỉ: {c.contact.address}</li>
      </ul>
    </PolicyLayout>
  );
}
