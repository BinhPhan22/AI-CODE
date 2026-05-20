import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { createProduct, listProducts } from "@/lib/productStore";
import type { MockProduct } from "@/data/mockProducts";

export const runtime = "nodejs";

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: Partial<MockProduct>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.slug || !body.name || !body.priceVnd || !body.category || !body.brand) {
    return NextResponse.json(
      { error: "Thiếu trường bắt buộc: slug, name, priceVnd, category, brand" },
      { status: 400 },
    );
  }
  try {
    const created = await createProduct({
      slug: body.slug,
      name: body.name,
      shortDesc: body.shortDesc ?? "",
      description: body.description ?? "",
      ingredients: body.ingredients ?? "",
      usage: body.usage ?? "",
      warnings: body.warnings ?? "",
      aiSummary: body.aiSummary ?? "",
      priceVnd: body.priceVnd,
      compareAtVnd: body.compareAtVnd,
      rating: body.rating ?? 4.5,
      reviewCount: body.reviewCount ?? 0,
      thumbnail: body.thumbnail ?? "",
      images: body.images ?? [],
      category: body.category,
      brand: body.brand,
      tags: body.tags ?? [],
    });
    return NextResponse.json({ ok: true, product: created });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Tạo thất bại" },
      { status: 400 },
    );
  }
}
