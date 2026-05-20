import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { addDocument, listDocuments } from "@/lib/knowledgeBase";
import { parseFile } from "@/lib/fileParser";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const documents = await listDocuments();
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Form data parse error" }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  const description = (formData.get("description") as string) || undefined;
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "Thiếu file" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const { fileType, chunks } = await parseFile(buffer, file.name);
    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "Không trích được nội dung từ file (file rỗng hoặc bị bảo vệ?)" },
        { status: 400 },
      );
    }
    const doc = await addDocument({
      source: file.name,
      filename: file.name,
      fileType,
      chunks,
      description,
    });
    return NextResponse.json({ ok: true, document: doc });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Parse thất bại" },
      { status: 400 },
    );
  }
}
