import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, verifyDeletePassword } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const leads = db.prepare("SELECT * FROM leads ORDER BY id DESC").all();
  const cibilChecks = db.prepare("SELECT * FROM cibil_checks ORDER BY id DESC").all();
  return NextResponse.json({ ok: true, leads, cibilChecks });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "Missing lead ID" }, { status: 400 });

  const db = getDb();
  db.prepare("UPDATE leads SET status = ?, notes = ? WHERE id = ?").run(
    String(body.status || "New"),
    String(body.notes || ""),
    id
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!verifyDeletePassword(req.headers.get("x-delete-password"))) {
    return NextResponse.json({ error: "Invalid delete password." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing lead ID" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM leads WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
