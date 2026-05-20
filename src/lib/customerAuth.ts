/**
 * Customer session — cookie HMAC, payload chứa customerId.
 * Tách biệt admin session (cookie name khác): vihealth_customer.
 */

import crypto from "crypto";
import { cookies } from "next/headers";
import { getCustomerById, type CustomerPublic } from "@/lib/customerStore";

const COOKIE_NAME = "vihealth_customer";
const MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 ngày

function getSecret(): string {
  return (
    process.env.CUSTOMER_SESSION_SECRET ??
    process.env.ADMIN_SESSION_SECRET ??
    "dev-secret-change-me-in-production"
  );
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

interface CustomerSession {
  iat: number;
  cid: string;
}

function makeToken(cid: string): string {
  const payload: CustomerSession = { iat: Date.now(), cid };
  const json = JSON.stringify(payload);
  return Buffer.from(json).toString("base64url") + "." + sign(json);
}

function decode(token: string): CustomerSession | null {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  try {
    const payload = Buffer.from(b64, "base64url").toString("utf8");
    if (sign(payload) !== sig) return null;
    const parsed = JSON.parse(payload) as CustomerSession;
    if (Date.now() - parsed.iat > MAX_AGE_SEC * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createCustomerSession(cid: string) {
  cookies().set(COOKIE_NAME, makeToken(cid), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export function destroyCustomerSession() {
  cookies().delete(COOKIE_NAME);
}

export async function getCurrentCustomer(): Promise<CustomerPublic | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = decode(token);
  if (!session) return null;
  const customer = await getCustomerById(session.cid);
  if (!customer || !customer.isActive) return null;
  return customer;
}
