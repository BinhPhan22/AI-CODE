import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/adminAuth";
import { getSession, setAnalysis } from "@/lib/chatHistory";
import { analyzeChat } from "@/lib/chatAnalyzer";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (me.role === "manager") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const force = body?.force === true;

  const session = await getSession(params.id);
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (session.messages.length === 0) {
    return NextResponse.json({ error: "Hội thoại rỗng, không có gì để phân tích" }, { status: 400 });
  }

  // Cache hit
  if (session.analysis && !force) {
    return NextResponse.json({ analysis: session.analysis, cached: true });
  }

  try {
    const analysis = await analyzeChat(session.messages, {
      fullName: session.customerName,
      email: session.customerEmail,
    });
    const updated = await setAnalysis(params.id, analysis);
    return NextResponse.json({ analysis: updated?.analysis, cached: false });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Phân tích thất bại" },
      { status: 500 },
    );
  }
}
