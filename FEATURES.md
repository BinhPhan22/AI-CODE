# ViHealth.vn — Danh sách tính năng

Phiên bản 1.2 · Tháng 5/2026

## 🌐 Public website (không cần đăng nhập)

| Trang | URL | Tính năng |
|---|---|---|
| Trang chủ | `/` | Banner hero, AI chat trung tâm, sản phẩm gợi ý hai bên tự update theo chat, danh mục 12 mục, sản phẩm nổi bật, CTA newsletter |
| Sản phẩm | `/products` | Filter theo danh mục/giá/brand/rating auto-apply, search TF-IDF tiếng Việt, sort 5 kiểu, pagination 12/trang, chip filter đang chọn |
| Chi tiết sản phẩm | `/products/[slug]` | Ảnh chính + thumbnails, mô tả, thành phần, hướng dẫn, cảnh báo, nhận xét AI, thêm vào giỏ / mua ngay, sản phẩm liên quan |
| AI Chat fullscreen | `/chat` | Trò chuyện dài với AI, lịch sử hội thoại |
| Giỏ hàng | `/cart` | Thay đổi SL, xoá, nhập địa chỉ, chọn COD/QR, tổng hợp tự động |
| Xác nhận đơn | `/cart/confirm/[orderNumber]` | QR thanh toán (auto/VietQR), thông tin chuyển khoản, polling status |
| Tra cứu đơn | `/orders/track` | Khách vãng lai nhập mã đơn + SĐT, xem timeline 5 bước |
| Blog | `/blog` | Bài viết kiến thức sức khoẻ |
| Liên hệ | `/contact` | Thông tin liên hệ, form gửi email, links social |
| Về chúng tôi | `/about` | Câu chuyện thương hiệu, sứ mệnh, đội ngũ, stats |
| Chính sách | `/policy/{shipping,return,payment,privacy,terms}` | 5 trang chính sách đầy đủ |

## 🤖 AI tư vấn sức khoẻ

- **Engine:** Claude Sonnet 4.6 qua streaming SSE
- **Scope siết:** chỉ trả lời y tế/dinh dưỡng/TPCN/vật lý trị liệu — off-topic refuse trong 1 câu
- **RAG retrieval:** TF-IDF + BM25 tiếng Việt
  - Top 6 sản phẩm liên quan inject vào prompt
  - Top 3 chunks kho kiến thức inject vào prompt
- **Gợi ý sản phẩm:** AI dán `[SUGGEST_PRODUCTS]slug-1,slug-2[/SUGGEST_PRODUCTS]` → frontend parse → sidebar trang chủ tự update
- **Cá nhân hoá:** customer đã login → tự inject `healthProfile` (tuổi, mục tiêu, dị ứng, bệnh nền...)

## 👤 Customer (khách hàng)

| Trang | URL | Tính năng |
|---|---|---|
| Đăng ký | `/account/signup` | Email + họ tên + mật khẩu, auto-login sau signup |
| Đăng nhập | `/account/login` | Email + password |
| Tài khoản | `/account` | 3 sections: hồ sơ cơ bản, hồ sơ sức khoẻ (10 mục tiêu, dị ứng, bệnh nền), lịch sử mua hàng |

- Password hash bằng **scrypt** (built-in Node)
- Session cookie HMAC SHA-256, hết hạn 30 ngày
- Khách vãng lai vẫn dùng được AI chat & đặt hàng — login chỉ để cá nhân hoá + lịch sử

## 🔐 Admin Panel

Đăng nhập tại `/admin/login`. 3 role:
- **super_admin** — toàn quyền + quản lý user
- **admin** — CRUD sản phẩm/đơn/content/knowledge
- **manager** — xem dashboard + đơn hàng

| Trang | URL | Tính năng |
|---|---|---|
| Dashboard | `/admin` | Stats sản phẩm/đơn/KB/users/doanh thu, đơn cần xử lý, recent orders |
| Báo cáo | `/admin/reports` | Period picker (today/yesterday/week/month/year/custom), 6 summary cards, trend chart, top 15 sản phẩm bán chạy, doanh thu theo NCC + category |
| Sản phẩm | `/admin/products` | List + cột NCC, giá vốn, margin. CRUD đầy đủ với form: slug, name, brand, supplier, category, price/cost/compare, ảnh, mô tả/thành phần/hướng dẫn/cảnh báo/AI summary, tags |
| Nhà cung cấp | `/admin/suppliers` | CRUD inline, MST, người liên hệ, đếm số SP, ghi chú |
| Đơn hàng | `/admin/orders` | List với filter, detail page, đổi status |
| Nội dung trang | `/admin/content` | 7 tab: chung, hero, benefits, categories, contact, bank, social — sửa toàn bộ text site |
| Kho kiến thức | `/admin/knowledge` | Drag&drop upload PDF/DOCX/XLSX/TXT, auto chunk + index, list + xoá |
| Tài khoản admin | `/admin/users` (super_admin only) | Tạo user mới với role, đổi password, kích hoạt/vô hiệu |
| Cài đặt | `/admin/settings` | Logo upload (PNG/JPG/SVG/WebP ≤2MB), brand colors picker, **storage info** (size, record count, last modified mỗi file), API keys status |

## 💰 Thanh toán & Đơn hàng

- **COD** — ghi nhận đơn ngay, trả tiền khi nhận hàng
- **QR chuyển khoản** — tự sinh qua pay2s.vn (auto-confirm) hoặc VietQR.io (manual)
- **Webhook** `/api/payment/webhook` nhận callback pay2s
- **Status flow:** chờ thanh toán → chờ xác nhận → đã xác nhận → đang giao → đã giao
- **Tracking:** customer-facing tại `/orders/track` (mã đơn + SĐT)

## 🔍 Search Engine (RAG)

- **TF-IDF + BM25** với Vietnamese tokenizer
- Normalize bỏ dấu + bigram cho cụm từ ngắn
- Stopwords tiếng Việt + tiếng Anh
- Index in-memory với cache 60s, auto-invalidate khi admin sửa
- Scale tới ~10K sản phẩm — sau đó switch sang embedding API (đã code path sẵn)

## 📊 Báo cáo doanh thu

- Period: hôm nay / hôm qua / 7 ngày / tháng / năm / tuỳ chọn
- Summary: doanh thu, đơn đã bán, AOV, lợi nhuận ước tính (từ giá vốn), margin %
- Trend chart CSS thuần (no dep) — 24h / day / month bucket
- Top 15 sản phẩm theo doanh thu, kèm lợi nhuận từng SP
- Doanh thu theo nhà cung cấp (% share)
- Doanh thu theo danh mục
- "Đơn chờ thanh toán" tách riêng

## 📦 Lưu trữ

MVP dùng JSON file trong `data/` (gitignored):
- `products.json` — catalog
- `orders.json` — đơn hàng
- `customers.json` — tài khoản khách
- `admin-users.json` — tài khoản admin
- `suppliers.json` — nhà cung cấp
- `knowledge.json` — chunks tài liệu AI
- `settings.json` — nội dung admin sửa
- `contact-messages.json` — form contact

Roadmap: migrate sang PostgreSQL + Prisma (schema đã sẵn).

## 🎨 Brand

- Logo: heart-pill icon + wordmark "vihealth.vn"
- Màu chính: **#EC008C** magenta
- Màu phụ: **#00A6E5** blue
- Tagline: "Living Well Every Day"
- Admin có thể upload logo riêng + đổi brand colors

## 🛠 Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS 3.4
- **AI:** Anthropic Claude Sonnet 4.6
- **Search:** TF-IDF + BM25 tự build
- **State (client):** Zustand
- **Validation:** Zod
- **Auth:** scrypt hash + HMAC SHA-256 signed cookies
- **File parser:** pdf-parse, mammoth (DOCX), xlsx (SheetJS)
- **Payment:** pay2s.vn API + VietQR.io fallback
- **Icons:** lucide-react
- **Deploy target:** Vercel (free tier OK)

## 📈 Số liệu hiện tại

- 34 sản phẩm mẫu
- 6 nhà cung cấp mẫu
- 12 danh mục
- 30+ tags semantic
- 0 phụ thuộc external embedding API (chạy được offline khỏi network)
