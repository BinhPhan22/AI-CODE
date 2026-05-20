/**
 * Payment integration — pay2s.vn (QR chuyển khoản tự động + webhook)
 *
 * Tài liệu pay2s.vn: https://pay2s.vn/docs (cần đăng ký lấy API key)
 *
 * Cấu trúc tổng quát:
 * 1. Frontend gọi /api/payment/create-qr → backend gọi pay2s.vn → trả về QR image URL + paymentRef
 * 2. Hiển thị QR cho user, polling /api/payment/status mỗi 3-5s
 * 3. Khi user chuyển khoản xong, pay2s.vn gọi webhook /api/payment/webhook → đánh dấu đơn đã thanh toán
 *
 * Khi chưa có API key pay2s, fallback dùng VietQR.io để render QR (nhưng KHÔNG có auto-confirm).
 */

import { siteContent } from "@/data/siteContent";

export interface CreateQrInput {
  amountVnd: number;
  orderNumber: string;
}

export interface CreateQrResult {
  /** URL ảnh QR. */
  qrImageUrl: string;
  /** Nội dung chuyển khoản (đã được encode vào QR). */
  transferContent: string;
  /** Tham chiếu giao dịch của pay2s — null nếu fallback VietQR. */
  paymentRef: string | null;
  /** Provider thực sự dùng. */
  provider: "pay2s" | "vietqr_fallback";
}

/**
 * Sinh QR thanh toán cho 1 đơn hàng.
 */
export async function createQr(input: CreateQrInput): Promise<CreateQrResult> {
  const { amountVnd, orderNumber } = input;
  const content = `VIHEALTH ${orderNumber}`;

  // === Ưu tiên: gọi pay2s.vn nếu có API key ===
  if (process.env.PAY2S_API_KEY) {
    try {
      const res = await fetch("https://api.pay2s.vn/v1/payments/qr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.PAY2S_API_KEY}`,
        },
        body: JSON.stringify({
          amount: amountVnd,
          content,
          orderNumber,
          bankAccount: siteContent.bank.accountNumber,
          bankCode: siteContent.bank.bankBin,
          accountName: siteContent.bank.accountName,
          // Webhook tự động khi user thanh toán xong
          webhookUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/api/payment/webhook`,
        }),
      });
      if (!res.ok) throw new Error(`pay2s.vn API error: ${res.status}`);
      const data = (await res.json()) as {
        qrImageUrl: string;
        paymentRef: string;
        content: string;
      };
      return {
        qrImageUrl: data.qrImageUrl,
        transferContent: data.content ?? content,
        paymentRef: data.paymentRef,
        provider: "pay2s",
      };
    } catch (err) {
      console.error("[payment] pay2s.vn failed, fallback VietQR:", err);
      // rơi xuống fallback
    }
  }

  // === Fallback: VietQR.io (chỉ render QR, KHÔNG auto-confirm) ===
  const bin = siteContent.bank.bankBin;
  const acc = siteContent.bank.accountNumber;
  const name = encodeURIComponent(siteContent.bank.accountName);
  const info = encodeURIComponent(content);
  const qrImageUrl = `https://img.vietqr.io/image/${bin}-${acc}-compact2.png?amount=${amountVnd}&addInfo=${info}&accountName=${name}`;

  return {
    qrImageUrl,
    transferContent: content,
    paymentRef: null,
    provider: "vietqr_fallback",
  };
}

/**
 * Kiểm tra trạng thái thanh toán của 1 paymentRef.
 * Pay2s.vn hỗ trợ GET /v1/payments/{ref}/status.
 */
export async function checkPaymentStatus(
  paymentRef: string,
): Promise<"pending" | "paid" | "failed"> {
  if (!process.env.PAY2S_API_KEY) return "pending";
  try {
    const res = await fetch(
      `https://api.pay2s.vn/v1/payments/${paymentRef}/status`,
      { headers: { Authorization: `Bearer ${process.env.PAY2S_API_KEY}` } },
    );
    if (!res.ok) return "pending";
    const data = (await res.json()) as { status: string };
    if (data.status === "paid" || data.status === "success") return "paid";
    if (data.status === "failed" || data.status === "expired") return "failed";
    return "pending";
  } catch {
    return "pending";
  }
}

/**
 * Validate webhook signature từ pay2s.vn.
 * (Triển khai chi tiết tuỳ theo doc — mỗi provider khác nhau.)
 */
export function verifyPay2sSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  // TODO: triển khai HMAC SHA256 với secret từ pay2s.vn doc
  if (!process.env.PAY2S_WEBHOOK_SECRET) return false;
  return Boolean(signature && rawBody);
}
