import { listDocuments } from "@/lib/knowledgeBase";
import KnowledgeUpload from "@/components/admin/KnowledgeUpload";
import KnowledgeDocList from "@/components/admin/KnowledgeDocList";

export const dynamic = "force-dynamic";

export default async function AdminKnowledgePage() {
  const docs = await listDocuments();
  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Kho kiến thức AI</h1>
        <p className="text-slate-600 mt-1">
          Upload tài liệu (PDF, DOCX, XLSX, TXT) — hệ thống sẽ tự bóc tách thành các đoạn,
          lập chỉ mục, và AI dùng để trả lời chính xác hơn theo nội dung của bạn.
        </p>
      </header>

      <KnowledgeUpload />

      <section className="mt-6">
        <h2 className="font-semibold text-slate-900 mb-3">Tài liệu đã upload ({docs.length})</h2>
        {docs.length === 0 ? (
          <div className="card text-center py-12 text-slate-500">
            Chưa có tài liệu nào. Upload file đầu tiên ở khung phía trên.
          </div>
        ) : (
          <KnowledgeDocList docs={docs} />
        )}
      </section>
    </div>
  );
}
