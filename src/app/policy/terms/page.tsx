import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { siteContent } from "@/data/siteContent";

export const metadata: Metadata = { title: "Điều khoản sử dụng" };

export default function TermsPolicyPage() {
  const c = siteContent;
  return (
    <PolicyLayout title="Điều khoản sử dụng" updated="01/05/2026">
      <p>Khi truy cập và sử dụng ViHealth.vn, bạn đồng ý tuân thủ các điều khoản dưới đây. Vui lòng đọc kỹ trước khi mua hàng hoặc sử dụng dịch vụ AI.</p>

      <h2 className="text-xl font-semibold text-slate-900">1. Định nghĩa</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>&quot;Chúng tôi&quot;:</strong> {c.companyName}, Mã số thuế {c.contact.taxCode}.</li>
        <li><strong>&quot;Dịch vụ&quot;:</strong> website ViHealth.vn, AI chat tư vấn và các sản phẩm bán trên nền tảng.</li>
        <li><strong>&quot;Người dùng&quot;:</strong> bất kỳ cá nhân nào truy cập, đăng ký hoặc mua hàng trên ViHealth.vn.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">2. Phạm vi dịch vụ</h2>
      <p>ViHealth.vn cung cấp:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Tư vấn dinh dưỡng và lối sống lành mạnh qua AI 24/7.</li>
        <li>Bán thực phẩm chức năng (TPCN) chính hãng từ các thương hiệu uy tín.</li>
        <li>Bài viết kiến thức sức khoẻ.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">3. Lưu ý quan trọng về tư vấn AI</h2>
      <div className="not-prose card bg-amber-50 border-amber-200 my-4">
        <p className="text-sm text-amber-900">
          <strong>AI không thay thế bác sĩ.</strong> Nội dung tư vấn từ AI chỉ mang tính tham khảo giáo dục. Bạn nên hỏi ý kiến bác sĩ hoặc dược sĩ trước khi sử dụng bất kỳ TPCN nào, đặc biệt nếu đang mang thai, cho con bú, có bệnh nền, đang dùng thuốc kê đơn, hoặc dưới 18 tuổi.
        </p>
      </div>

      <h2 className="text-xl font-semibold text-slate-900">4. Tài khoản người dùng</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Bạn chịu trách nhiệm bảo mật mật khẩu và mọi hoạt động trên tài khoản của mình.</li>
        <li>Thông báo ngay cho chúng tôi nếu nghi ngờ tài khoản bị xâm nhập.</li>
        <li>Không sử dụng tài khoản người khác hoặc tạo nhiều tài khoản nhằm trục lợi (mã giảm giá, voucher).</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">5. Hành vi bị cấm</h2>
      <p>Người dùng không được:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Đăng nội dung vi phạm pháp luật, đe doạ, quấy rối, phân biệt đối xử.</li>
        <li>Cố tình khai thác lỗi hệ thống, tấn công bảo mật.</li>
        <li>Sử dụng AI để tư vấn cho mục đích phi pháp.</li>
        <li>Lan truyền thông tin sai lệch về sản phẩm và sức khoẻ.</li>
        <li>Sao chép nội dung website cho mục đích thương mại mà không có sự đồng ý.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">6. Quyền sở hữu trí tuệ</h2>
      <p>Toàn bộ nội dung trên ViHealth.vn (text, hình ảnh, logo, mã nguồn) thuộc sở hữu của {c.companyName} hoặc đối tác và được bảo vệ bởi luật sở hữu trí tuệ Việt Nam.</p>

      <h2 className="text-xl font-semibold text-slate-900">7. Trách nhiệm và miễn trừ</h2>
      <p>ViHealth.vn nỗ lực đảm bảo độ chính xác của thông tin, tuy nhiên:</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Không bảo đảm AI sẽ trả lời chính xác 100% — bạn nên đối chiếu với bác sĩ với các vấn đề nghiêm trọng.</li>
        <li>Không chịu trách nhiệm thiệt hại gián tiếp phát sinh từ việc sử dụng dịch vụ.</li>
        <li>Có thể tạm ngưng dịch vụ để bảo trì với thông báo trước.</li>
      </ul>

      <h2 className="text-xl font-semibold text-slate-900">8. Thay đổi điều khoản</h2>
      <p>Chúng tôi có thể cập nhật điều khoản theo thời gian. Khi có thay đổi quan trọng, chúng tôi thông báo qua email hoặc banner trên website.</p>

      <h2 className="text-xl font-semibold text-slate-900">9. Luật áp dụng và giải quyết tranh chấp</h2>
      <p>Các tranh chấp phát sinh được giải quyết theo pháp luật Việt Nam. Trước khi đưa ra toà án, các bên cam kết thiện chí đàm phán giải quyết.</p>

      <h2 className="text-xl font-semibold text-slate-900">10. Liên hệ</h2>
      <p>Mọi câu hỏi về điều khoản, vui lòng liên hệ <a href={`mailto:${c.contact.email}`} className="text-brand-700 underline">{c.contact.email}</a> hoặc hotline {c.contact.phone}.</p>
    </PolicyLayout>
  );
}
