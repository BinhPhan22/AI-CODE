/**
 * Supplier store — đọc/ghi vào data/suppliers.json.
 * Seed từ mockSuppliers lần đầu.
 */

import { promises as fs } from "fs";
import path from "path";
import { mockSuppliers, type Supplier } from "@/data/mockSuppliers";

const FILE = path.join(process.cwd(), "data", "suppliers.json");

async function read(): Promise<Supplier[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Supplier[];
  } catch {
    await write(mockSuppliers);
    return mockSuppliers;
  }
}

async function write(list: Supplier[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2), "utf8");
}

export async function listSuppliers(): Promise<Supplier[]> {
  return read();
}

export async function getSupplier(id: string): Promise<Supplier | null> {
  const all = await read();
  return all.find((s) => s.id === id) ?? null;
}

export async function createSupplier(
  input: Omit<Supplier, "id" | "createdAt" | "updatedAt">,
): Promise<Supplier> {
  if (!input.name?.trim()) throw new Error("Tên nhà cung cấp không được để trống");
  const all = await read();
  const id = `sup_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  const now = new Date().toISOString();
  const created: Supplier = {
    ...input,
    name: input.name.trim(),
    id,
    createdAt: now,
    updatedAt: now,
  };
  all.push(created);
  await write(all);
  return created;
}

export async function updateSupplier(
  id: string,
  patch: Partial<Omit<Supplier, "id" | "createdAt">>,
): Promise<Supplier | null> {
  const all = await read();
  const idx = all.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await write(all);
  return all[idx];
}

export async function deleteSupplier(id: string): Promise<boolean> {
  const all = await read();
  const next = all.filter((s) => s.id !== id);
  if (next.length === all.length) return false;
  await write(next);
  return true;
}

/** Build map { id → supplier } để lookup nhanh trong reports. */
export async function getSupplierMap(): Promise<Map<string, Supplier>> {
  const list = await read();
  return new Map(list.map((s) => [s.id, s]));
}
