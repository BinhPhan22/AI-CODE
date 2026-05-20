import { getSettings } from "@/lib/settingsStore";
import ContentEditor from "@/components/admin/ContentEditor";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const settings = await getSettings();
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Nội dung trang</h1>
        <p className="text-slate-600 mt-1">
          Chỉnh sửa text hiển thị trên website. Thay đổi áp dụng ngay sau khi lưu.
        </p>
      </header>
      <ContentEditor initial={settings} />
    </div>
  );
}
