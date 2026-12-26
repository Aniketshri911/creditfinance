import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, verifyDeletePassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getProducts } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ ok: true, products: getProducts({ activeOnly: false }) });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();
  const baseSlug = String(body.name || "product")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = String(body.slug || `${baseSlug}-${Date.now().toString().slice(-4)}`);

  const featuresArray = Array.isArray(body.features)
    ? body.features
    : String(body.features || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

  const result = db
    .prepare(
      `INSERT INTO products (
        type, slug, name, provider, category, badge, rate_or_fee,
        max_amount_or_cover, tenure_or_type, min_cibil, rating, features,
        description, tracking_url, pass_lead_id, is_featured, is_active, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      String(body.type || "credit_card"),
      slug,
      String(body.name || "New Product"),
      String(body.provider || "Partner Bank"),
      String(body.category || "General"),
      String(body.badge || ""),
      String(body.rate_or_fee || ""),
      String(body.max_amount_or_cover || ""),
      String(body.tenure_or_type || ""),
      Number(body.min_cibil || 650),
      Number(body.rating || 4.7),
      JSON.stringify(featuresArray),
      String(body.description || ""),
      String(body.tracking_url || "").trim(),
      body.pass_lead_id === false || body.pass_lead_id === 0 ? 0 : 1,
      body.is_featured ? 1 : 0,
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
  if (!id) return NextResponse.json({ error: "Missing product ID" }, { status: 400 });

  const featuresArray = Array.isArray(body.features)
    ? body.features
    : String(body.features || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

  const db = getDb();
  db.prepare(
    `UPDATE products SET
      type = ?, name = ?, provider = ?, category = ?, badge = ?, rate_or_fee = ?,
      max_amount_or_cover = ?, tenure_or_type = ?, min_cibil = ?, rating = ?,
      features = ?, description = ?, tracking_url = ?, pass_lead_id = ?, is_featured = ?, is_active = ?, sort_order = ?
     WHERE id = ?`
  ).run(
    String(body.type || "credit_card"),
    String(body.name || ""),
    String(body.provider || ""),
    String(body.category || ""),
    String(body.badge || ""),
    String(body.rate_or_fee || ""),
    String(body.max_amount_or_cover || ""),
    String(body.tenure_or_type || ""),
    Number(body.min_cibil || 650),
    Number(body.rating || 4.7),
    JSON.stringify(featuresArray),
    String(body.description || ""),
    String(body.tracking_url || "").trim(),
    body.pass_lead_id === false || body.pass_lead_id === 0 ? 0 : 1,
    body.is_featured ? 1 : 0,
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
  if (!id) return NextResponse.json({ error: "Missing product ID" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM products WHERE id = ?").run(id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
