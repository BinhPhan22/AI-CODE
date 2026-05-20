# ViHealth.vn

> **Nền tảng sức khoẻ & dinh dưỡng tích hợp AI chat 24/7** — tư vấn cá nhân hoá bởi Claude AI + RAG retrieval trên catalog sản phẩm và kho kiến thức.

Phiên bản: **1.2** · Tháng 5/2026

Xem [FEATURES.md](./FEATURES.md) cho danh sách đầy đủ các tính năng.

---

## ⚡ Khởi động trong 5 phút

### 1. Cài dependencies

```bash
npm install --legacy-peer-deps
```

> Cần `--legacy-peer-deps` do `eslint-config-next@14` chỉ support ESLint 8.

### 2. Cấu hình `.env.local`

```bash
cp .env.example .env.local
```

Mở `.env.local` và điền **2 biến tối thiểu**:

```dotenv
ANTHROPIC_API_KEY=sk-ant-...                # lấy tại console.anthropic.com
ADMIN_PASSWORD=your-strong-password         # mật khẩu admin lần đầu
ADMIN_SESSION_SECRET=random-32-chars        # openssl rand -hex 32
```

### 3. Chạy dev server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

### 4. Đăng nhập admin lần đầu

1. Vào http://localhost:3000/admin/login
2. Username: `admin`
3. Password: giá trị `ADMIN_PASSWORD` ở `.env.local`
4. Lần đăng nhập đầu tiên → hệ thống tự tạo super_admin user
5. Có thể xoá `ADMIN_PASSWORD` khỏi env sau khi tạo xong

---

## 📂 Cấu trúc thư mục

```
prisma/
  schema.prisma             # DB schema (chưa migrate)
public/
  logo-icon.svg, logo.svg, favicon.svg
  uploads/                  # logo, ảnh admin upload (gitignored)
data/                       # JSON storage (gitignored - không commit data user)
  products.json
  orders.json
  customers.json
  admin-users.json
  suppliers.json
  knowledge.json
  settings.json
  contact-messages.json
src/
  app/
    page.tsx                # Trang chủ
    layout.tsx
    products/               # Catalog + chi tiết
    chat/                   # AI chat fullscreen
    cart/                   # Giỏ hàng + xác nhận đơn
    orders/track/           # Tra cứu đơn (khách vãng lai)
    account/                # Customer: login, signup, profile
    admin/
      (auth)/login/         # Admin login (no sidebar)
      (panel)/              # Admin panel với sidebar
        page.tsx            # Dashboard
        reports/            # Báo cáo doanh thu
        products/           # CRUD sản phẩm
        suppliers/          # CRUD nhà cung cấp
        orders/             # Quản lý đơn
        content/            # Sửa nội dung site
        knowledge/          # Kho kiến thức AI
        users/              # Quản lý admin (super_admin only)
        settings/           # Logo, brand colors, storage info
    api/                    # API routes
      account/              # Customer auth + profile + orders
      admin/                # Admin operations
      chat/                 # Claude streaming + RAG
      orders/               # Public order create + tracking
      payment/webhook/      # pay2s.vn callback
      contact/              # Contact form
    blog/, about/, contact/, policy/{shipping,return,payment,privacy,terms}/
  components/
    Header, Footer, AIChat, ProductCard, ProductFilter, SortSelect
    AddToCartButton, CartBadge, ContactForm
    SuggestedProducts, HealthDisclaimer, PolicyLayout
    OrderTrackForm, ProfileFormClient, HealthProfileEditor
    CustomerAuthForm, CustomerLogoutButton, AdminLogoutButton
    admin/
      ProductForm, SupplierManager, ContentEditor
      LogoUploader, BrandColorsEditor
      KnowledgeUpload, KnowledgeDocList
      RevenueChart, ReportPeriodPicker
      UserCreateForm, UserRowActions
      OrderStatusSelect, AdminDeleteButton
  lib/
    claude.ts               # Anthropic SDK + RAG system prompt
    productSearch.ts        # TF-IDF search trên catalog
    knowledgeBase.ts        # KB storage + search
    fileParser.ts           # PDF/DOCX/XLSX → text
    textSearch.ts           # TF-IDF + BM25 engine (VN)
    productStore.ts         # CRUD sản phẩm (JSON)
    supplierStore.ts        # CRUD NCC
    orderStore.ts           # CRUD đơn hàng
    customerStore.ts        # Customer users + scrypt hash
    customerAuth.ts         # Customer session
    adminUsers.ts           # Admin users + roles + scrypt
    adminAuth.ts            # Admin session (HMAC)
    settingsStore.ts        # Site content overlay
    storageInfo.ts          # File size, record count
    payment.ts              # pay2s.vn + VietQR fallback
    reports.ts              # Aggregate doanh thu, top SP, theo NCC
    parseSuggestions.ts     # Parse [SUGGEST_PRODUCTS] tag
    utils.ts, prisma.ts
  data/
    siteContent.ts          # Defaults cho settings
    mockProducts.ts         # 34 SP seed
    mockSuppliers.ts        # 6 NCC seed
  store/
    cart.ts                 # Zustand cart (persisted)
    suggestedProducts.ts    # Sidebar sản phẩm gợi ý
  middleware.ts             # Bảo vệ /admin/*
```

---

## 🔧 Biến môi trường

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | Lấy tại [console.anthropic.com](https://console.anthropic.com) |
| `CLAUDE_MODEL` | | Mặc định `claude-sonnet-4-6` |
| `ADMIN_PASSWORD` | ✅ lần đầu | Bootstrap super_admin lần đầu |
| `ADMIN_SESSION_SECRET` | ✅ | 32+ ký tự random — `openssl rand -hex 32` |
| `CUSTOMER_SESSION_SECRET` | | Tách riêng cookie customer (mặc định dùng ADMIN_SESSION_SECRET) |
| `PAY2S_API_KEY` | | Khi có → QR auto-confirm. Không có → VietQR fallback |
| `PAY2S_WEBHOOK_SECRET` | | Verify webhook từ pay2s |
| `DATABASE_URL` | | Khi migrate sang PostgreSQL |
| `NEXT_PUBLIC_SITE_URL` | | Mặc định http://localhost:3000 |
| `NEXT_PUBLIC_GA_ID` | | Google Analytics |
| `OPENAI_API_KEY` / `VOYAGE_API_KEY` | | Nếu chuyển sang embedding search (catalog ≥10K SP) |

---

## 🚀 Đưa lên GitHub & Vercel

### 1. Khởi tạo git local

```bash
cd "website sức khoẻ"
git init
git add .
git commit -m "feat: initial ViHealth.vn v1.2"
```

### 2. Đẩy lên GitHub

```bash
# Tạo repo trên github.com (private), sau đó:
git branch -M main
git remote add origin git@github.com:USERNAME/vihealth.git
git push -u origin main
```

### 3. Deploy Vercel

1. Vào [vercel.com/new](https://vercel.com/new) → Import repo
2. Framework preset: **Next.js** (auto detect)
3. Thêm Environment Variables (paste từ `.env.local`, **không** thêm `data/` đâu):
   - `ANTHROPIC_API_KEY`
   - `ADMIN_PASSWORD` (chỉ lần đầu)
   - `ADMIN_SESSION_SECRET`
   - Các biến khác nếu có
4. Build command: `npm install --legacy-peer-deps && npm run build`
5. Deploy

⚠️ **Lưu ý production:** Vercel có filesystem read-only. JSON storage trong `data/` sẽ KHÔNG persist giữa các deploy. Trước khi launch thật, cần migrate sang:
- **PostgreSQL (Prisma)** — schema đã sẵn ở `prisma/schema.prisma`
- Hoặc **Vercel KV / Vercel Postgres**
- Hoặc **Supabase / Railway**

Trong giai đoạn dev và demo, file-based storage hoạt động tốt khi chạy local hoặc trên VPS có disk persistent.

---

## 📋 Test checklist (khi muốn verify hoạt động)

### Public site
- [ ] Trang chủ load, AI chat hiện trung tâm
- [ ] Hỏi AI "tôi mất ngủ" → sidebar trái/phải tự update sản phẩm magie, ashwagandha
- [ ] Hỏi AI "1 + 1 = ?" → AI từ chối trong 1 câu ("Xin lỗi, tôi chỉ tư vấn...")
- [ ] Click danh mục "Vitamin & Khoáng" → trang products filter đúng (6 SP)
- [ ] Click khoảng giá "300-700k" → URL update, filter ngay
- [ ] Click thương hiệu "Blackmores" → kết hợp filter
- [ ] Search "vitamin c" ở Header → kết quả TF-IDF
- [ ] Đổi sort → re-order ngay
- [ ] Click vào sản phẩm → chi tiết, thêm giỏ hàng
- [ ] Giỏ hàng → đặt COD → trang xác nhận
- [ ] Giỏ hàng → đặt QR → QR + thông tin chuyển khoản
- [ ] Tra cứu đơn `/orders/track` với mã + SĐT → status timeline

### Customer
- [ ] Signup `/account/signup` → auto-login → `/account`
- [ ] Login `/account/login`
- [ ] Update hồ sơ sức khoẻ (tuổi, giới, mục tiêu, dị ứng)
- [ ] Hỏi AI → AI nhớ thông tin cá nhân
- [ ] Đặt 1 đơn khi đã login → đơn hiện trong "Lịch sử mua hàng"

### Admin
- [ ] Login `/admin/login` với username `admin` + password env
- [ ] Dashboard hiện stats
- [ ] `/admin/reports` → đổi period, xem trend chart, top SP
- [ ] `/admin/products/new` → tạo sản phẩm mới → hiện trên website
- [ ] `/admin/suppliers` → thêm NCC mới
- [ ] `/admin/orders/[mã]` → đổi status → khách tra cứu thấy update
- [ ] `/admin/content` → đổi tagline → website hiện text mới
- [ ] `/admin/knowledge` → upload PDF → AI trả lời theo nội dung file
- [ ] `/admin/users` (super_admin) → tạo user mới với role admin
- [ ] `/admin/settings` → upload logo PNG → Header/Footer hiện logo mới
- [ ] `/admin/settings` → xem storage info, tất cả file `data/`

---

## 📦 Scripts

```bash
npm run dev          # dev server với hot reload
npm run build        # production build
npm run start        # chạy build
npm run lint         # ESLint
npm run db:generate  # Prisma generate (khi dùng DB)
npm run db:migrate   # Prisma migrate
npm run db:studio    # Prisma Studio GUI
```

---

## 🐛 Troubleshooting

**`ERESOLVE` khi npm install:**
```bash
npm install --legacy-peer-deps
```

**AI chat trả về error:**
- Check `ANTHROPIC_API_KEY` trong `.env.local`
- Check console.anthropic.com → đủ credit
- Network có chặn `api.anthropic.com` không

**Admin login không vào được:**
- Check `ADMIN_PASSWORD` và `ADMIN_SESSION_SECRET` trong `.env.local`
- Restart server sau khi sửa env
- Username phải là `admin` cho lần đầu

**Upload PDF lỗi parse:**
- File phải dưới 20MB
- PDF bị scan ảnh (không có text layer) sẽ không parse được — cần OCR trước

**Product không filter đúng:**
- Xoá `data/products.json` → restart → seed lại từ `mockProducts.ts`

---

## 📄 License

Internal — © 2026 ViHealth.vn

---

## 🤝 Liên hệ team dev

Email: hello@vihealth.vn
