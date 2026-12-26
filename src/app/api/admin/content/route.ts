import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession, verifyDeletePassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getFaqs, getPartners, getTestimonials } from "@/lib/queries";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    ok: true,
    partners: getPartners(false),
    testimonials: getTestimonials(false),
    faqs: getFaqs(false),
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const entity = String(body.entity || "");
  const db = getDb();

  if (entity === "partner") {
    db.prepare(
      "INSERT INTO partners (name, category, logo_text, accent_color, is_active, sort_order) VALUES (?, ?, ?, ?, 1, ?)"
    ).run(
      String(body.name || "New Partner"),
      String(body.category || "Bank"),
      String(body.logo_text || body.name || "PARTNER"),
      String(body.accent_color || "#0B5FFF"),
      Number(body.sort_order || 0)
    );
  } else if (entity === "testimonial") {
    db.prepare(
      "INSERT INTO testimonials (name, city, product_used, rating, quote, is_active) VALUES (?, ?, ?, ?, ?, 1)"
    ).run(
      String(body.name || "Customer"),
      String(body.city || "India"),
      String(body.product_used || "CIBIL Score"),
      Number(body.rating || 5),
      String(body.quote || "")
    );
  } else if (entity === "faq") {
    db.prepare(
      "INSERT INTO faqs (category, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, 1)"
    ).run(
      String(body.category || "General"),
      String(body.question || ""),
      String(body.answer || ""),
      Number(body.sort_order || 0)
    );
  } else {
    return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!verifyDeletePassword(req.headers.get("x-delete-password"))) {
    return NextResponse.json({ error: "Invalid delete password." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const entity = searchParams.get("entity");
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

  const db = getDb();
  if (entity === "partner") db.prepare("DELETE FROM partners WHERE id = ?").run(id);
  else if (entity === "testimonial") db.prepare("DELETE FROM testimonials WHERE id = ?").run(id);
  else if (entity === "faq") db.prepare("DELETE FROM faqs WHERE id = ?").run(id);
  else return NextResponse.json({ error: "Unknown entity" }, { status: 400 });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
