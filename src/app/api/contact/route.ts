import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

const Schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(20).optional().or(z.literal("")),
  subject: z.string().min(1).max(100),
  message: z.string().min(5).max(5000),
});

/**
 * POST /api/contact
 * Lưu tin nhắn vào file JSON (data/contact-messages.json) và gửi email thông báo (nếu cấu hình).
 *
 * 👉 Khi DB sẵn sàng, thay file storage bằng `prisma.contactMessage.create(...)`.
 * 👉 Khi tích hợp email service (Resend, Sendgrid), uncomment phần gửi email bên dưới.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin không hợp lệ", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const record = {
    ...parsed.data,
    receivedAt: new Date().toISOString(),
    userAgent: req.headers.get("user-agent") ?? "",
  };

  // === Storage ===
  try {
    const dataDir = path.join(process.cwd(), "data");
    await fs.mkdir(dataDir, { recursive: true });
    const file = path.join(dataDir, "contact-messages.json");
    let list: unknown[] = [];
    try {
      const existing = await fs.readFile(file, "utf8");
      list = JSON.parse(existing);
    } catch {
      // file chưa tồn tại — bỏ qua
    }
    list.push(record);
    await fs.writeFile(file, JSON.stringify(list, null, 2), "utf8");
  } catch (err) {
    console.error("[contact] save failed:", err);
    return NextResponse.json({ error: "Không lưu được tin nhắn." }, { status: 500 });
  }

  // === Email notification (tuỳ chọn — cần cấu hình RESEND_API_KEY hoặc tương đương) ===
  // if (process.env.RESEND_API_KEY) {
  //   await fetch("https://api.resend.com/emails", { ... });
  // }

  return NextResponse.json({ ok: true });
}
