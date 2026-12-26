import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getDb } from "./db";

const SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "credit-finance-super-secret-key-2026"
);

export const ADMIN_COOKIE_NAME = "cf_admin_session";

export interface AdminSession {
  id: number;
  email: string;
  name: string;
  role: string;
}

export async function signAdminToken(payload: AdminSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      id: Number(payload.id),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export function verifyDeletePassword(candidate: string | null): boolean {
  if (!candidate) return false;
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = 'delete_password_hash' LIMIT 1")
    .get() as { value: string } | undefined;
  if (!row?.value) return false;
  return bcrypt.compareSync(candidate, row.value);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  return "127.0.0.1";
}
