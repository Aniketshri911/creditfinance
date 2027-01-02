import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

const KEYS = [
  "cibil_api_enabled",
  "cibil_api_url",
  "cibil_api_key",
  "cibil_api_secret",
  "cibil_api_auth_header",
  "cibil_api_score_path",
];

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings WHERE key LIKE 'cibil_api_%'").all() as {
    key: string;
    value: string;
  }[];

  const config: Record<string, string> = {
    cibil_api_enabled: "0",
    cibil_api_url: "",
    cibil_api_key: "",
    cibil_api_secret: "",
    cibil_api_auth_header: "Authorization",
    cibil_api_score_path: "score",
  };

  for (const r of rows) {
    if (KEYS.includes(r.key)) {
      config[r.key] = r.value;
    }
  }

  return NextResponse.json({ ok: true, config });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();
  const upsert = db.prepare(
    "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );

  for (const k of KEYS) {
    if (k in body) {
      upsert.run(k, String(body[k] ?? "").trim());
    }
  }

  return NextResponse.json({ ok: true });
}
