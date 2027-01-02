import { NextRequest, NextResponse } from "next/server";
import { getDb, getNextCfId } from "@/lib/db";
import { getMatchedOffersForScore } from "@/lib/queries";
import { getClientIp } from "@/lib/auth";

function getBandFromScore(score: number): string {
  if (score >= 760) return "Excellent";
  if (score >= 710) return "Good";
  if (score >= 650) return "Fair";
  return "Needs Improvement";
}

function readByPath(obj: unknown, dotPath: string): unknown {
  if (!obj || typeof obj !== "object" || !dotPath) return undefined;
  return dotPath.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

async function fetchLiveCibilScore(payload: {
  full_name: string;
  mobile: string;
  email: string;
  pan: string;
  dob: string;
  employment_type: string;
  monthly_income: number;
}) {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings WHERE key LIKE 'cibil_api_%'").all() as {
    key: string;
    value: string;
  }[];
  const cfg: Record<string, string> = {};
  for (const r of rows) cfg[r.key] = r.value;

  if (cfg.cibil_api_enabled !== "1" || !cfg.cibil_api_url) {
    return null;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (cfg.cibil_api_key) {
    const hName = cfg.cibil_api_auth_header || "Authorization";
    headers[hName] = hName.toLowerCase() === "authorization" && !cfg.cibil_api_key.startsWith("Bearer ")
      ? `Bearer ${cfg.cibil_api_key}`
      : cfg.cibil_api_key;
  }
  if (cfg.cibil_api_secret) {
    headers["x-api-secret"] = cfg.cibil_api_secret;
  }

  const res = await fetch(cfg.cibil_api_url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`CIBIL API returned HTTP ${res.status}`);
  }
  const data = await res.json();

  const candidatePaths = [
    cfg.cibil_api_score_path || "score",
    "score",
    "cibil_score",
    "credit_score",
    "data.score",
    "data.cibil_score",
    "result.score",
  ];
  let liveScore: number | null = null;
  for (const p of candidatePaths) {
    const val = Number(readByPath(data, p));
    if (!Number.isNaN(val) && val >= 300 && val <= 900) {
      liveScore = Math.round(val);
      break;
    }
  }
  if (liveScore === null) {
    throw new Error("Could not parse valid 300-900 score from CIBIL API response.");
  }

  return {
    score: liveScore,
    score_band: getBandFromScore(liveScore),
    utilization_pct: Number(readByPath(data, "utilization_pct") ?? readByPath(data, "data.utilization_pct") ?? 22),
    payment_history_pct: Number(readByPath(data, "payment_history_pct") ?? readByPath(data, "data.payment_history_pct") ?? 98),
    credit_age_years: Number(readByPath(data, "credit_age_years") ?? readByPath(data, "data.credit_age_years") ?? 4.2),
    active_accounts: Number(readByPath(data, "active_accounts") ?? readByPath(data, "data.active_accounts") ?? 3),
  };
}

function computeRealisticScore(pan: string, income: number, employment: string): {
  score: number;
  score_band: string;
  utilization_pct: number;
  payment_history_pct: number;
  credit_age_years: number;
  active_accounts: number;
} {
  const normalizedPan = pan.trim().toUpperCase();
  let hash = 0;
  for (let i = 0; i < normalizedPan.length; i++) {
    hash = (hash * 31 + normalizedPan.charCodeAt(i)) % 10000;
  }

  let base = 660 + (hash % 150);
  if (income >= 100000) base += 25;
  else if (income >= 50000) base += 12;
  else if (income < 25000) base -= 20;

  if (employment === "Salaried") base += 10;

  const score = Math.max(580, Math.min(865, base));

  let score_band = "Needs Improvement";
  if (score >= 760) score_band = "Excellent";
  else if (score >= 710) score_band = "Good";
  else if (score >= 650) score_band = "Fair";

  const utilization_pct = score >= 760 ? 12 + (hash % 16) : score >= 700 ? 25 + (hash % 20) : 45 + (hash % 30);
  const payment_history_pct = score >= 760 ? 99 + (hash % 2) : score >= 700 ? 95 + (hash % 4) : 84 + (hash % 10);
  const credit_age_years = Number((1.5 + ((hash % 70) / 10)).toFixed(1));
  const active_accounts = 1 + (hash % 6);

  return {
    score,
    score_band,
    utilization_pct,
    payment_history_pct: Math.min(100, payment_history_pct),
    credit_age_years,
    active_accounts,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const full_name = String(body.full_name || "").trim();
    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const email = String(body.email || "").trim();
    const pan = String(body.pan || "").trim().toUpperCase();
    const dob = String(body.dob || "").trim();
    const employment_type = String(body.employment_type || "Salaried").trim();
    const monthly_income = Number(body.monthly_income || 50000);
    const utm_source = String(body.utm_source || "Organic").trim() || "Organic";
    const utm_medium = String(body.utm_medium || "").trim();
    const utm_campaign = String(body.utm_campaign || "").trim();
    const utm_content = String(body.utm_content || "").trim();
    const aff_id = String(body.aff_id || "").trim();
    const sub_aff_id = String(body.sub_aff_id || "").trim();
    const tid = String(body.tid || "").trim();

    if (!full_name || mobile.length < 10 || pan.length !== 10) {
      return NextResponse.json(
        { error: "Please provide valid Full Name, 10-digit Mobile Number, and 10-character PAN." },
        { status: 400 }
      );
    }

    const liveMetrics = await fetchLiveCibilScore({
      full_name,
      mobile,
      email,
      pan,
      dob,
      employment_type,
      monthly_income,
    });
    const metrics = liveMetrics || computeRealisticScore(pan, monthly_income, employment_type);
    const reference_id = getNextCfId({ aff_id, sub_aff_id, tid });
    const ip_address = getClientIp(req);
    const created_at = new Date().toISOString();

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO cibil_checks (
          reference_id, full_name, mobile, email, pan, dob, employment_type,
          monthly_income, score, score_band, utilization_pct, payment_history_pct,
          credit_age_years, active_accounts, utm_source, utm_medium, utm_campaign,
          utm_content, aff_id, sub_aff_id, tid, ip_address, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        reference_id,
        full_name,
        mobile,
        email,
        pan,
        dob,
        employment_type,
        monthly_income,
        metrics.score,
        metrics.score_band,
        metrics.utilization_pct,
        metrics.payment_history_pct,
        metrics.credit_age_years,
        metrics.active_accounts,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        aff_id,
        sub_aff_id,
        tid,
        ip_address,
        created_at
      );

    const check = db
      .prepare("SELECT * FROM cibil_checks WHERE id = ?")
      .get(Number(result.lastInsertRowid));

    const matched = getMatchedOffersForScore(metrics.score);

    return NextResponse.json({ ok: true, check, matched }, { status: 201 });
  } catch (err) {
    console.error("CIBIL API error:", err);
    return NextResponse.json({ error: "Failed to generate CIBIL report." }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref");
  const db = getDb();

  if (ref) {
    const check = db
      .prepare("SELECT * FROM cibil_checks WHERE reference_id = ? LIMIT 1")
      .get(ref) as { score: number } | undefined;
    if (!check) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }
    const matched = getMatchedOffersForScore(check.score);
    return NextResponse.json({ ok: true, check, matched });
  }

  return NextResponse.json({ error: "Missing reference ID." }, { status: 400 });
}
