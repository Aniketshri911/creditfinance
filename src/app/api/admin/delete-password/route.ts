import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const COMBINATION_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const newPassword = String(body.new_password || "");

  if (!COMBINATION_REGEX.test(newPassword)) {
    return NextResponse.json(
      {
        error:
          "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
      },
      { status: 400 }
    );
  }

  const hash = bcrypt.hashSync(newPassword, 10);
  const db = getDb();
  db.prepare(
    "INSERT INTO site_settings (key, value) VALUES ('delete_password_hash', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  ).run(hash);

  return NextResponse.json({ ok: true });
}
