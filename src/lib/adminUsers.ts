/**
 * Admin Users — quản lý nhiều tài khoản quản trị.
 *
 * Lưu vào data/admin-users.json. Password hash bằng scrypt (built-in Node, không cần dep).
 *
 * Roles:
 *   - super_admin: toàn quyền + tạo/xoá users khác
 *   - admin:       full CRUD sản phẩm, đơn, content, knowledge — KHÔNG quản lý users
 *   - manager:     xem dashboard, đơn hàng, sản phẩm (read-only ở roadmap)
 *
 * Backward compat: lần đầu chạy, nếu file chưa có VÀ env ADMIN_PASSWORD được set,
 * login bằng ADMIN_PASSWORD sẽ TỰ ĐỘNG tạo user "admin" role super_admin.
 */

import { promises as fs } from "fs";
import path from "path";
import { scryptSync, randomBytes, timingSafeEqual, createHash } from "crypto";

const USERS_FILE = path.join(process.cwd(), "data", "admin-users.json");

export type AdminRole = "super_admin" | "admin" | "manager";

export interface AdminUser {
  id: string;
  username: string;          // lowercase, unique
  email: string;
  fullName: string;
  passwordHash: string;      // format: scrypt$N$r$p$saltB64$hashB64
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  createdBy?: string;        // id của user tạo
}

/** Hide passwordHash khi trả ra ngoài. */
export type AdminUserPublic = Omit<AdminUser, "passwordHash">;

// ===== Storage =====

interface UserState {
  users: AdminUser[];
}

async function readState(): Promise<UserState> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf8");
    return JSON.parse(raw) as UserState;
  } catch {
    return { users: [] };
  }
}

async function writeState(state: UserState) {
  await fs.mkdir(path.dirname(USERS_FILE), { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(state, null, 2), "utf8");
}

// ===== Password hashing =====

const SCRYPT_N = 16384;
const SCRYPT_r = 8;
const SCRYPT_p = 1;
const HASH_BYTES = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, HASH_BYTES, {
    N: SCRYPT_N,
    r: SCRYPT_r,
    p: SCRYPT_p,
  });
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
  if (test.length !== hash.length) return false;
  return timingSafeEqual(hash, test);
}

// ===== Validation =====

const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUsername(u: string): string | null {
  if (!USERNAME_RE.test(u)) return "Username 3-32 ký tự, chỉ a-z, 0-9, dấu . _ -";
  return null;
}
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
  return `usr_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`;
}

export async function listUsers(): Promise<AdminUserPublic[]> {
  const s = await readState();
  return s.users.map(stripHash);
}

export async function getUserByUsername(username: string): Promise<AdminUser | null> {
  const s = await readState();
  return s.users.find((u) => u.username === username.toLowerCase()) ?? null;
}

export async function getUserById(id: string): Promise<AdminUserPublic | null> {
  const s = await readState();
  const u = s.users.find((x) => x.id === id);
  return u ? stripHash(u) : null;
}

export async function countUsers(): Promise<number> {
  const s = await readState();
  return s.users.length;
}

export async function countActiveSuperAdmins(): Promise<number> {
  const s = await readState();
  return s.users.filter((u) => u.role === "super_admin" && u.isActive).length;
}

export interface CreateUserInput {
  username: string;
  email: string;
  fullName: string;
  password: string;
  role: AdminRole;
  createdBy?: string;
}

export async function createUser(input: CreateUserInput): Promise<AdminUserPublic> {
  const username = input.username.toLowerCase().trim();
  const u = validateUsername(username);
  if (u) throw new Error(u);
  const e = validateEmail(input.email);
  if (e) throw new Error(e);
  const p = validatePassword(input.password);
  if (p) throw new Error(p);

  const state = await readState();
  if (state.users.some((x) => x.username === username)) {
    throw new Error(`Username "${username}" đã tồn tại`);
  }
  if (state.users.some((x) => x.email.toLowerCase() === input.email.toLowerCase())) {
    throw new Error("Email đã được sử dụng");
  }
  const now = new Date().toISOString();
  const record: AdminUser = {
    id: newId(),
    username,
    email: input.email.trim(),
    fullName: input.fullName.trim(),
    passwordHash: hashPassword(input.password),
    role: input.role,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    createdBy: input.createdBy,
  };
  state.users.push(record);
  await writeState(state);
  return stripHash(record);
}

export interface UpdateUserInput {
  fullName?: string;
  email?: string;
  role?: AdminRole;
  isActive?: boolean;
  password?: string;
}

export async function updateUser(id: string, patch: UpdateUserInput): Promise<AdminUserPublic> {
  const state = await readState();
  const idx = state.users.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error("Không tìm thấy user");
  const u = state.users[idx];
  if (patch.email && patch.email.toLowerCase() !== u.email.toLowerCase()) {
    const e = validateEmail(patch.email);
    if (e) throw new Error(e);
    if (state.users.some((x) => x.id !== id && x.email.toLowerCase() === patch.email!.toLowerCase())) {
      throw new Error("Email đã được dùng");
    }
  }
  if (patch.password) {
    const p = validatePassword(patch.password);
    if (p) throw new Error(p);
  }

  // Không cho phép vô hiệu hoá super_admin cuối cùng
  if (
    (patch.isActive === false || (patch.role && patch.role !== "super_admin")) &&
    u.role === "super_admin" &&
    u.isActive
  ) {
    const remaining = state.users.filter(
      (x) => x.id !== id && x.role === "super_admin" && x.isActive,
    ).length;
    if (remaining === 0) {
      throw new Error("Không thể hạ quyền/vô hiệu hoá super_admin cuối cùng");
    }
  }

  const updated: AdminUser = {
    ...u,
    ...(patch.fullName !== undefined ? { fullName: patch.fullName.trim() } : {}),
    ...(patch.email ? { email: patch.email.trim() } : {}),
    ...(patch.role ? { role: patch.role } : {}),
    ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
    ...(patch.password ? { passwordHash: hashPassword(patch.password) } : {}),
    updatedAt: new Date().toISOString(),
  };
  state.users[idx] = updated;
  await writeState(state);
  return stripHash(updated);
}

export async function deleteUser(id: string): Promise<void> {
  const state = await readState();
  const u = state.users.find((x) => x.id === id);
  if (!u) throw new Error("Không tìm thấy user");
  if (u.role === "super_admin" && u.isActive) {
    const others = state.users.filter(
      (x) => x.id !== id && x.role === "super_admin" && x.isActive,
    ).length;
    if (others === 0) {
      throw new Error("Không thể xoá super_admin cuối cùng");
    }
  }
  state.users = state.users.filter((x) => x.id !== id);
  await writeState(state);
}

export async function recordLogin(id: string): Promise<void> {
  const state = await readState();
  const idx = state.users.findIndex((u) => u.id === id);
  if (idx === -1) return;
  state.users[idx].lastLoginAt = new Date().toISOString();
  await writeState(state);
}

// ===== Authentication =====

export interface AuthResult {
  user: AdminUserPublic;
  /** True nếu vừa được tạo do fallback ADMIN_PASSWORD env. */
  bootstrapped?: boolean;
}

/**
 * Xác thực username + password.
 * Backward compat: nếu chưa có user nào VÀ env ADMIN_PASSWORD set,
 * username "admin" với password = ADMIN_PASSWORD sẽ tự tạo super_admin lần đầu.
 */
export async function authenticate(
  username: string,
  password: string,
): Promise<AuthResult | null> {
  const u = username.toLowerCase().trim();
  const existing = await getUserByUsername(u);

  if (existing) {
    if (!existing.isActive) return null;
    if (!verifyPassword(password, existing.passwordHash)) return null;
    await recordLogin(existing.id);
    return { user: stripHash(existing) };
  }

  // Bootstrap: tạo super_admin đầu tiên nếu khớp ADMIN_PASSWORD env và file rỗng
  const count = await countUsers();
  if (count === 0 && u === "admin" && process.env.ADMIN_PASSWORD) {
    const envPw = process.env.ADMIN_PASSWORD;
    // Constant-time compare
    const a = createHash("sha256").update(envPw).digest();
    const b = createHash("sha256").update(password).digest();
    if (!timingSafeEqual(a, b)) return null;
    const created = await createUser({
      username: "admin",
      email: "admin@vihealth.vn",
      fullName: "Quản trị viên",
      password,
      role: "super_admin",
    });
    return { user: created, bootstrapped: true };
  }

  return null;
}

function stripHash(u: AdminUser): AdminUserPublic {
  const { passwordHash: _, ...rest } = u;
  return rest;
}
