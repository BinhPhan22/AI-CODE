import { Info } from "lucide-react";

export default function HealthDisclaimer() {
  return (
    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
      <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="text-sm text-amber-900 leading-relaxed">
        <strong className="font-semibold">Lưu ý quan trọng:</strong> Sản phẩm
        này không phải là thuốc và không có tác dụng thay thế thuốc chữa bệnh.
        Tư vấn từ AI chỉ mang tính tham khảo; vui lòng hỏi ý kiến bác sĩ hoặc
        dược sĩ trước khi dùng, đặc biệt nếu bạn đang mang thai, cho con bú,
        có bệnh nền hoặc đang dùng thuốc kê đơn.
      </div>
    </div>
  );
}
