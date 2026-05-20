import type { Metadata } from "next";
import OrderTrackForm from "@/components/OrderTrackForm";

export const metadata: Metadata = {
  title: "Tra cứu đơn hàng",
  description: "Theo dõi trạng thái đơn hàng của bạn tại ViHealth.vn",
};

export default function OrderTrackPage() {
  return (
    <div className="container-content py-10 max-w-2xl">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Tra cứu đơn hàng</h1>
        <p className="text-slate-600 mt-2">
          Nhập mã đơn và số điện thoại đặt hàng để xem trạng thái và chi tiết.
        </p>
      </header>
      <OrderTrackForm />
    </div>
  );
}
