/**
 * Admin session — cookie ký HMAC, payload chứa userId + role.
 *
 * Cấu hình env:
 *   ADMIN_SESSION_SECRET=random-32+-chars        (bắt buộc, để ký session)
 *   ADMIN_PASSWORD=...                            (chỉ cần lần đầu — bootstrap)
 *
 * Khi Clerk + roles sẵn sàng, thay toàn bộ bằng `auth()` từ @clerk/nextjs.
 */

import crypto from "crypto";
import { cookies } from "next/headers";
import {
  getUserById,
  type AdminRole,
  type AdminUserPublic,
} from "@/lib/adminUsers";

const COOKIE_NAME = "vihealth_admin";
const MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 ngày

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? "dev-secret-change-me-in-production";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

interface SessionPayload {
  iat: number;
  uid: string;
  role: AdminRole;
}

function makeToken(uid: string, role: AdminRole): string {
  const payload: SessionPayload = { iat: Date.now(), uid, role };
  const json = JSON.stringify(payload);
  const sig = sign(json);
  return Buffer.from(json).toString("base64url") + "." + sig;
}

function decodeToken(token: string): SessionPayload | null {
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  try {
    const payload = Buffer.from(payloadB64, "base64url").toString("utf8");
    if (sign(payload) !== sig) return null;
    const parsed = JSON.parse(payload) as SessionPayload;
    if (Date.now() - parsed.iat > MAX_AGE_SEC * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createAdminSession(uid: string, role: AdminRole) {
  const token = makeToken(uid, role);
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export function destroyAdminSession() {
  cookies().delete(COOKIE_NAME);
}

export function getSessionPayload(): SessionPayload | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return decodeToken(token);
}

export function isAdminAuthenticated(): boolean {
  return getSessionPayload() !== null;
}

/** Lấy user hiện tại (nullable). Trả về null nếu hết hạn hoặc user bị xoá/vô hiệu. */
export async function getCurrentUser(): Promise<AdminUserPublic | null> {
  const session = getSessionPayload();
  if (!session) return null;
  const user = await getUserById(session.uid);
  if (!user || !user.isActive) return null;
  return user;
}

/** Check user có quyền hay không. */
export function hasRole(role: AdminRole | undefined, allowed: AdminRole[]): boolean {
  if (!role) return false;
  return allowed.includes(role);
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  admin: "Quản trị",
  manager: "Quản lý",
};
