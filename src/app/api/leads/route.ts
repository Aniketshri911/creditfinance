import { NextRequest, NextResponse } from "next/server";
import { getDb, getNextCfId } from "@/lib/db";
import { getClientIp } from "@/lib/auth";

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildTrackingRedirect(rawUrl: string, leadId: string, passLeadId: boolean): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const placeholderRegex =
    /\{sub_aff_id\}|\{subid\}|\{sub_id\}|\{lead_id\}|%7Bsub_aff_id%7D|%7Bsubid%7D|%7Bsub_id%7D|%7Blead_id%7D/gi;

  if (!passLeadId) {
    return trimmed.replace(placeholderRegex, "");
  }

  const encoded = encodeURIComponent(leadId);
  if (placeholderRegex.test(trimmed)) {
    return trimmed.replace(placeholderRegex, encoded);
  }

  try {
    const url = new URL(trimmed);
    url.searchParams.set("sub_aff_id", leadId);
    return url.toString();
  } catch {
    const sep = trimmed.includes("?") ? "&" : "?";
    return `${trimmed}${sep}sub_aff_id=${encoded}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const full_name = String(body.full_name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const email = String(body.email || "").trim();
    const pan = String(body.pan || "").trim().toUpperCase();
    const city = String(body.city || "").trim();
    const product_type = String(body.product_type || "general").trim();
    const product_id = body.product_id ? Number(body.product_id) : null;
    const product_name = String(body.product_name || "General Inquiry").trim();
    const cibil_score = body.cibil_score ? Number(body.cibil_score) : null;
    const cibil_check_id = body.cibil_check_id ? Number(body.cibil_check_id) : null;
    const monthly_income = Number(body.monthly_income || 0);
    const loan_amount = Number(body.loan_amount || 0);
    const notes = String(body.notes || "").trim();

    const utm_source = String(body.utm_source || "Organic").trim() || "Organic";
    const utm_medium = String(body.utm_medium || "").trim();
    const utm_campaign = String(body.utm_campaign || "").trim();
    const utm_content = String(body.utm_content || "").trim();
    const aff_id = String(body.aff_id || "").trim();
    const sub_aff_id = String(body.sub_aff_id || "").trim();
    const tid = String(body.tid || "").trim();

    if (!full_name || !/^[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Please enter a valid Full Name and 10-digit Indian Mobile Number." },
        { status: 400 }
      );
    }

    if (product_type !== "general") {
      if (!EMAIL_REGEX.test(email)) {
        return NextResponse.json(
          { error: "Please enter a valid Email ID." },
          { status: 400 }
        );
      }
      if (!PAN_REGEX.test(pan)) {
        return NextResponse.json(
          { error: "Please enter a valid PAN Number in AAAAA0000A format." },
          { status: 400 }
        );
      }
    }

    const db = getDb();
    const sub_id = getNextCfId({ aff_id, sub_aff_id, tid });
    const reference_id = sub_id;
    const ip_address = getClientIp(req);
    const created_at = new Date().toISOString();

    let redirect_url = "";
    if (product_id) {
      const prod = db
        .prepare("SELECT tracking_url, pass_lead_id FROM products WHERE id = ? LIMIT 1")
        .get(product_id) as { tracking_url?: string; pass_lead_id?: number } | undefined;
      if (prod?.tracking_url) {
        redirect_url = buildTrackingRedirect(prod.tracking_url, sub_id, prod.pass_lead_id !== 0);
      }
    }

    const result = db
      .prepare(
        `INSERT INTO leads (
          reference_id, cibil_check_id, full_name, mobile, email, pan, city,
          product_type, product_id, product_name, cibil_score, monthly_income,
          loan_amount, sub_id, utm_source, utm_medium, utm_campaign, utm_content,
          aff_id, sub_aff_id, tid, ip_address, status, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)`
      )
      .run(
        reference_id,
        cibil_check_id,
        full_name,
        mobile,
        email,
        pan,
        city,
        product_type,
        product_id,
        product_name,
        cibil_score,
        monthly_income,
        loan_amount,
        sub_id,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        aff_id,
        sub_aff_id,
        tid,
        ip_address,
        notes,
        created_at
      );

    const lead = db
      .prepare("SELECT * FROM leads WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    return NextResponse.json({ ok: true, lead, sub_id, redirect_url }, { status: 201 });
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
      `SELECT reference_id, full_name, product_type, product_name, cibil_score, sub_id, status, created_at
       FROM leads
       WHERE reference_id = ? OR mobile = ?
       ORDER BY id DESC`
    )
    .all(query.toUpperCase(), cleanDigits);

  return NextResponse.json({ ok: true, applications: rows });
}
