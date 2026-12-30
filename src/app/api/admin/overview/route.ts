import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const totalCibil = (db.prepare("SELECT COUNT(*) as c FROM cibil_checks").get() as { c: number }).c;
  const totalLeads = (db.prepare("SELECT COUNT(*) as c FROM leads").get() as { c: number }).c;
  const totalProducts = (db.prepare("SELECT COUNT(*) as c FROM products WHERE is_active = 1").get() as { c: number }).c;
  const totalServices = (db.prepare("SELECT COUNT(*) as c FROM services WHERE is_active = 1").get() as { c: number }).c;
  const totalPushSubscribers = (db.prepare("SELECT COUNT(*) as c FROM push_subscribers WHERE permission = 'granted'").get() as { c: number }).c;

  const avgScoreRow = db.prepare("SELECT ROUND(AVG(score)) as avg_score FROM cibil_checks").get() as {
    avg_score: number | null;
  };

  const leadsByType = db
    .prepare("SELECT product_type, COUNT(*) as count FROM leads GROUP BY product_type")
    .all();

  const utmBreakdown = db
    .prepare(
      `SELECT COALESCE(NULLIF(utm_source, ''), 'Organic') as utm_source,
              product_type,
              COUNT(*) as lead_count
       FROM leads
       GROUP BY COALESCE(NULLIF(utm_source, ''), 'Organic'), product_type
       ORDER BY lead_count DESC`
    )
    .all() as { utm_source: string; product_type: string; lead_count: number }[];

  const bestByUtmMap = new Map<
    string,
    { utm_source: string; best_product_type: string; best_count: number; total_leads: number }
  >();
  for (const row of utmBreakdown) {
    const existing = bestByUtmMap.get(row.utm_source);
    if (!existing) {
      bestByUtmMap.set(row.utm_source, {
        utm_source: row.utm_source,
        best_product_type: row.product_type,
        best_count: row.lead_count,
        total_leads: row.lead_count,
      });
    } else {
      existing.total_leads += row.lead_count;
    }
  }
  const utmPerformance = Array.from(bestByUtmMap.values()).sort((a, b) => b.total_leads - a.total_leads);

  const recentCibil = db
    .prepare("SELECT * FROM cibil_checks ORDER BY id DESC LIMIT 10")
    .all();

  const recentLeads = db
    .prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 10")
    .all();

  return NextResponse.json({
    ok: true,
    stats: {
      totalCibil,
      totalLeads,
      totalProducts,
      totalServices,
      totalPushSubscribers,
      avgScore: avgScoreRow.avg_score || 0,
      leadsByType,
      utmPerformance,
    },
    recentCibil,
    recentLeads,
  });
}
