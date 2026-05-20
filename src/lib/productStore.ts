/**
 * Product store — đọc/ghi vào data/products.json.
 *
 * Lần đầu chưa có file → seed từ mockProducts.ts. Sau đó admin CRUD ghi đè vào JSON.
 * Khi DB sẵn sàng: thay bằng prisma.product.*
 */

import { promises as fs } from "fs";
import path from "path";
import { mockProducts as seed, type MockProduct } from "@/data/mockProducts";
import { BRAND_TO_SUPPLIER } from "@/data/mockSuppliers";
import { invalidateProductIndex } from "@/lib/productSearch";

const FILE = path.join(process.cwd(), "data", "products.json");

/** Tự gán supplierId từ brand nếu chưa có. Dùng khi seed lần đầu. */
function withSupplier(p: MockProduct): MockProduct {
  if (p.supplierId) return p;
  const mapped = BRAND_TO_SUPPLIER[p.brand];
  return mapped ? { ...p, supplierId: mapped } : p;
}

async function readFile(): Promise<MockProduct[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as MockProduct[];
  } catch {
    // Seed lần đầu — backfill supplierId từ brand
    const seeded = seed.map(withSupplier);
    await writeFile(seeded);
    return seeded;
  }
}

async function writeFile(products: MockProduct[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(products, null, 2), "utf8");
  invalidateProductIndex();
}

export async function listProducts(): Promise<MockProduct[]> {
  return readFile();
}

export async function getProduct(slug: string): Promise<MockProduct | null> {
  const all = await readFile();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function createProduct(p: MockProduct): Promise<MockProduct> {
  const all = await readFile();
  if (all.some((x) => x.slug === p.slug)) {
    throw new Error(`Slug "${p.slug}" đã tồn tại`);
  }
  all.push(p);
  await writeFile(all);
  return p;
}

export async function updateProduct(
  slug: string,
  patch: Partial<MockProduct>,
): Promise<MockProduct | null> {
  const all = await readFile();
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch, slug: all[idx].slug }; // slug không đổi
  await writeFile(all);
  return all[idx];
}

export async function deleteProduct(slug: string): Promise<boolean> {
  const all = await readFile();
  const next = all.filter((p) => p.slug !== slug);
  if (next.length === all.length) return false;
  await writeFile(next);
  return true;
}
