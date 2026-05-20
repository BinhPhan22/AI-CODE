/**
 * Customer (khách hàng) store — data/customers.json
 *
 * Khác với adminUsers:
 *   - Đăng nhập bằng EMAIL (không phải username) — UX phổ thông hơn
 *   - Có healthProfile, addresses, lịch sử mua hàng (orders join theo customerId)
 *   - Cookie session riêng (vihealth_customer) tách biệt admin
 */

import { promises as fs } from "fs";
import path from "path";
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

const FILE = path.join(process.cwd(), "data", "customers.json");

export interface Address {
  id: string;
  recipient: string;
  phone: string;
  address: string;
  ward?: string;
  district: string;
  city: string;
  isDefault?: boolean;
}

export interface HealthProfile {
  dateOfBirth?: string;
  gender?: "male" | "female" | "other";
  heightCm?: number;
  weightKg?: number;
  goals?: string[];          // ["weight_loss", "muscle_gain", "better_sleep"...]
  allergies?: string[];      // ["đậu phộng", "hải sản"]
  conditions?: string[];     // ["tiểu đường", "cao huyết áp"]
  medications?: string[];
  diet?: string;             // "chay", "keto"...
  notes?: string;
}

export interface Customer {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  passwordHash: string;
  healthProfile?: HealthProfile;
  addresses: Address[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export type CustomerPublic = Omit<Customer, "passwordHash">;

// ===== Storage =====

async function readState(): Promise<Customer[]> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Customer[];
  } catch {
    return [];
  }
}

async function writeState(list: Customer[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(list, null, 2), "utf8");
}

// ===== Password hashing (scrypt) =====

const SCRYPT_N = 16384;
const SCRYPT_r = 8;
const SCRYPT_p = 1;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: SCRYPT_N, r: SCRYPT_r, p: SCRYPT_p });
  return `scrypt$${SCRYPT_N}$${SCRYPT_r}$${SCRYPT_p}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const N = parseInt(parts[1], 10);
  const r = parseInt(parts[2], 10);
  const p = parseInt(parts[3], 10);
  if (!N || !r || !p) return false;
  let salt: Buffer, hash: Buffer;
  try {
    salt = Buffer.from(parts[4], "base64");
    hash = Buffer.from(parts[5], "base64");
  } catch {
    return false;
  }
  const test = scryptSync(password, salt, hash.length, { N, r, p });
  return test.length === hash.length && timingSafeEqual(hash, test);
}

// ===== Validation =====

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(e: string): string | null {
  if (!EMAIL_RE.test(e)) return "Email không hợp lệ";
  return null;
}
export function validatePassword(p: string): string | null {
  if (p.length < 8) return "Mật khẩu tối thiểu 8 ký tự";
  return null;
}

// ===== CRUD =====

function newId(): string {
  return `cus_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`;
}

function stripHash(c: Customer): CustomerPublic {
  const { passwordHash: _ph, ...rest } = c;
  return rest;
}

export async function getCustomerByEmail(email: string): Promise<Customer | null> {
  const list = await readState();
  return list.find((c) => c.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getCustomerById(id: string): Promise<CustomerPublic | null> {
  const list = await readState();
  const c = list.find((x) => x.id === id);
  return c ? stripHash(c) : null;
}

export interface SignupInput {
  email: string;
  fullName: string;
  password: string;
  phone?: string;
}

export async function createCustomer(input: SignupInput): Promise<CustomerPublic> {
  const e = validateEmail(input.email);
  if (e) throw new Error(e);
  const p = validatePassword(input.password);
  if (p) throw new Error(p);
  if (!input.fullName?.trim()) throw new Error("Họ tên không được để trống");

  const list = await readState();
  if (list.some((c) => c.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error("Email này đã được đăng ký. Vui lòng đăng nhập.");
  }
  const now = new Date().toISOString();
  const record: Customer = {
    id: newId(),
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    phone: input.phone?.trim() || undefined,
    passwordHash: hashPassword(input.password),
    addresses: [],
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  list.push(record);
  await writeState(list);
  return stripHash(record);
}

export async function authenticateCustomer(
  email: string,
  password: string,
): Promise<CustomerPublic | null> {
  const c = await getCustomerByEmail(email);
  if (!c || !c.isActive) return null;
  if (!verifyPassword(password, c.passwordHash)) return null;
  // record login
  const list = await readState();
  const idx = list.findIndex((x) => x.id === c.id);
  if (idx !== -1) {
    list[idx].lastLoginAt = new Date().toISOString();
    await writeState(list);
  }
  return stripHash(c);
}

export interface UpdateCustomerInput {
  fullName?: string;
  phone?: string;
  password?: string;
  healthProfile?: HealthProfile;
  addresses?: Address[];
}

export async function updateCustomer(
  id: string,
  patch: UpdateCustomerInput,
): Promise<CustomerPublic> {
  const list = await readState();
  const idx = list.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error("Không tìm thấy khách hàng");
  if (patch.password) {
    const p = validatePassword(patch.password);
    if (p) throw new Error(p);
  }
  list[idx] = {
    ...list[idx],
    ...(patch.fullName !== undefined ? { fullName: patch.fullName.trim() } : {}),
    ...(patch.phone !== undefined ? { phone: patch.phone.trim() || undefined } : {}),
    ...(patch.password ? { passwordHash: hashPassword(patch.password) } : {}),
    ...(patch.healthProfile !== undefined ? { healthProfile: patch.healthProfile } : {}),
    ...(patch.addresses !== undefined ? { addresses: patch.addresses } : {}),
    updatedAt: new Date().toISOString(),
  };
  await writeState(list);
  return stripHash(list[idx]);
}

export async function listCustomers(): Promise<CustomerPublic[]> {
  const list = await readState();
  return list.map(stripHash);
}

export async function countCustomers(): Promise<number> {
  return (await readState()).length;
}
