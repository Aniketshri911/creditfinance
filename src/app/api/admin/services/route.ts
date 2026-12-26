import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, verifyDeletePassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getServices } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, services: getServices(false) });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();
  const slug =
    String(body.slug || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-") || `service-${Date.now()}`;

  const result = db
    .prepare(
      `INSERT INTO services (slug, title, category, icon, badge, description, href, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      String(body.title || "New Service"),
      String(body.category || "tools"),
      String(body.icon || "Sparkles"),
      String(body.badge || ""),
      String(body.description || ""),
      String(body.href || "/"),
      body.is_active === false || body.is_active === 0 ? 0 : 1,
      Number(body.sort_order || 0)
    );

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "Missing service ID" }, { status: 400 });

  const db = getDb();
  db.prepare(
    `UPDATE services SET title = ?, category = ?, icon = ?, badge = ?, description = ?, href = ?, is_active = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    String(body.title || ""),
    String(body.category || "tools"),
    String(body.icon || "Sparkles"),
    String(body.badge || ""),
    String(body.description || ""),
    String(body.href || "/"),
    body.is_active === false || body.is_active === 0 ? 0 : 1,
    Number(body.sort_order || 0),
    id
  );

  revalidatePath("/", "layout");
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
  if (!id) return NextResponse.json({ error: "Missing service ID" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM services WHERE id = ?").run(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
