import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { updateSettings, type OverridableSettings } from "@/lib/settingsStore";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: Partial<OverridableSettings>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Sanitize: strip undefined leaves
  const cleaned: Partial<OverridableSettings> = JSON.parse(
    JSON.stringify(body, (_k, v) => (v === undefined || v === "" ? undefined : v)),
  );

  await updateSettings(cleaned);
  return NextResponse.json({ ok: true });
}
