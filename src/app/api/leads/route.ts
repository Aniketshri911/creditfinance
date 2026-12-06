import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const full_name = String(body.full_name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const email = String(body.email || "").trim();
    const city = String(body.city || "").trim();
    const product_type = String(body.product_type || "general").trim();
    const product_id = body.product_id ? Number(body.product_id) : null;
    const product_name = String(body.product_name || "General Inquiry").trim();
    const cibil_score = body.cibil_score ? Number(body.cibil_score) : null;
    const cibil_check_id = body.cibil_check_id ? Number(body.cibil_check_id) : null;
    const monthly_income = Number(body.monthly_income || 0);
    const loan_amount = Number(body.loan_amount || 0);
    const notes = String(body.notes || "").trim();

    if (!full_name || mobile.length < 10) {
      return NextResponse.json(
        { error: "Full name and valid 10-digit mobile number are required." },
        { status: 400 }
      );
    }

    const reference_id = `CF-LD-${Math.floor(100000 + Math.random() * 900000)}`;
    const created_at = new Date().toISOString();

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO leads (
          reference_id, cibil_check_id, full_name, mobile, email, city,
          product_type, product_id, product_name, cibil_score, monthly_income,
          loan_amount, status, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)`
      )
      .run(
        reference_id,
        cibil_check_id,
        full_name,
        mobile,
        email,
        city,
        product_type,
        product_id,
        product_name,
        cibil_score,
        monthly_income,
        loan_amount,
        notes,
        created_at
      );

    const lead = db
      .prepare("SELECT * FROM leads WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (err) {
    console.error("Leads POST error:", err);
    return NextResponse.json({ error: "Failed to submit application." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = String(searchParams.get("q") || "").trim();
  if (!query) {
    return NextResponse.json({ error: "Enter a Reference ID or Mobile Number." }, { status: 400 });
  }

  const db = getDb();
  const cleanDigits = query.replace(/\D/g, "");
  const rows = db
    .prepare(
      `SELECT reference_id, full_name, product_type, product_name, cibil_score, status, created_at
       FROM leads
       WHERE reference_id = ? OR mobile = ?
       ORDER BY id DESC`
    )
    .all(query.toUpperCase(), cleanDigits);

  return NextResponse.json({ ok: true, applications: rows });
}
