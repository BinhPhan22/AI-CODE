import Link from "next/link";
import { getSettings } from "@/lib/settingsStore";
import { getStorageInfo, formatBytes } from "@/lib/storageInfo";
import LogoUploader from "@/components/admin/LogoUploader";
import BrandColorsEditor from "@/components/admin/BrandColorsEditor";
import { Database, FolderOpen, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  const storage = await getStorageInfo();
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Cài đặt</h1>
        <p className="text-slate-600 mt-1">Logo, màu thương hiệu, storage, cấu hình kỹ thuật</p>
      </header>

      <div className="space-y-6">
        <section>
          <h2 className="font-semibold text-slate-900 mb-3">Logo</h2>
          <LogoUploader currentUrl={settings.logoUrl} />
        </section>

        <section>
          <h2 className="font-semibold text-slate-900 mb-3">Màu thương hiệu</h2>
          <BrandColorsEditor currentColors={settings.brandColors} />
        </section>

        <section>
          <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Database className="w-4 h-4" /> Dữ liệu đang lưu ở đâu?
          </h2>
          <div className="card">
            <p className="text-sm text-slate-600 mb-4">
              Hiện tại MVP đang lưu vào file JSON trong thư mục <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">data/</code>. Tổng dung lượng: <strong>{formatBytes(storage.totalBytes)}</strong>.
              Khi scale lên (≥1000 đơn/ngày hoặc ≥5000 sản phẩm), nên migrate sang PostgreSQL — schema Prisma đã sẵn sàng.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2 font-medium">File</th>
                    <th className="py-2 font-medium">Nội dung</th>
                    <th className="py-2 font-medium">Số bản ghi</th>
                    <th className="py-2 font-medium">Dung lượng</th>
                    <th className="py-2 font-medium">Sửa lần cuối</th>
                  </tr>
                </thead>
                <tbody>
                  {storage.files.map((f) => (
                    <tr key={f.path} className="border-b border-slate-50 last:border-0">
                      <td className="py-3 font-mono text-xs">{f.path}</td>
                      <td className="py-3">
                        <div className="font-medium text-slate-900">{f.label}</div>
                        <div className="text-xs text-slate-500">{f.description}</div>
                      </td>
                      <td className="py-3 text-slate-700">
                        {f.exists ? f.recordCount ?? "—" : <span className="text-slate-400 text-xs">chưa tạo</span>}
                      </td>
                      <td className="py-3 text-slate-600">{f.exists ? formatBytes(f.bytes) : "—"}</td>
                      <td className="py-3 text-xs text-slate-500">
                        {f.lastModified ? new Date(f.lastModified).toLocaleString("vi-VN") : "—"}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-3 font-mono text-xs">public/uploads/</td>
                    <td className="py-3">
                      <div className="font-medium text-slate-900 flex items-center gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5" /> File uploaded
                      </div>
                      <div className="text-xs text-slate-500">Logo, ảnh do admin upload</div>
                    </td>
                    <td className="py-3 text-slate-400 text-xs">—</td>
                    <td className="py-3 text-slate-600">{formatBytes(storage.uploadsBytes)}</td>
                    <td className="py-3 text-xs text-slate-400">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              <strong>💡 Backup định kỳ:</strong> sao lưu thư mục <code className="bg-white px-1 rounded">data/</code> + <code className="bg-white px-1 rounded">public/uploads/</code> để không mất dữ liệu. Khi dùng git, thư mục này đã được <code className="bg-white px-1 rounded">.gitignore</code> nên không commit nhầm.
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold text-slate-900 mb-3">Bảo mật admin</h2>
          <div className="card text-sm space-y-3">
            <p className="text-slate-700">
              Tài khoản admin được quản lý qua trang <Link href="/admin/users" className="text-brand-500 underline">/admin/users</Link> (chỉ super admin truy cập). Mỗi user có username + mật khẩu riêng (hash bằng scrypt).
            </p>
            <p className="text-slate-600">
              Biến <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">ADMIN_PASSWORD</code> trong <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code> chỉ dùng cho lần đăng nhập đầu tiên — sau khi tạo super_admin thành công có thể xoá khỏi env.
            </p>
            <p className="text-slate-600">
              Quên mật khẩu của 1 user? Super admin có thể reset trực tiếp tại trang users.
            </p>
          </div>
        </section>

        <section>
          <h2 className="font-semibold text-slate-900 mb-3">Tích hợp & API keys</h2>
          <div className="card text-sm space-y-3">
            <KeyStatus
              name="ANTHROPIC_API_KEY"
              label="Claude AI (Anthropic)"
              required
              description="Bắt buộc để AI chat hoạt động."
              docUrl="https://console.anthropic.com"
            />
            <KeyStatus
              name="PAY2S_API_KEY"
              label="pay2s.vn"
              description="QR thanh toán tự động xác nhận. Không có key → fallback VietQR (không auto-confirm)."
              docUrl="https://pay2s.vn"
            />
            <KeyStatus
              name="DATABASE_URL"
              label="PostgreSQL"
              description="Khi dùng DB thay thế file storage. Hiện tại site đang dùng JSON files trong /data."
              docUrl="https://railway.app"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function KeyStatus({
  name,
  label,
  required,
  description,
  docUrl,
}: {
  name: string;
  label: string;
  required?: boolean;
  description: string;
  docUrl: string;
}) {
  // Note: process.env is server-side, only check existence (don't leak values)
  const isSet = Boolean(process.env[name]);
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
      <div>
        <div className="font-medium text-slate-900">
          {label} {required && <span className="text-rose-500 text-xs">*</span>}
        </div>
        <div className="text-xs text-slate-500 mt-0.5">{description}</div>
        <code className="text-[10px] text-slate-400 font-mono mt-1 inline-block">{name}</code>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span
          className={`chip text-xs ${
            isSet ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
          }`}
        >
          {isSet ? "Đã cấu hình" : "Chưa có"}
        </span>
        <a href={docUrl} target="_blank" rel="noreferrer" className="text-xs text-brand-500 hover:underline">
          Lấy key →
        </a>
      </div>
    </div>
  );
}
