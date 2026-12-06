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

  const avgScoreRow = db.prepare("SELECT ROUND(AVG(score)) as avg_score FROM cibil_checks").get() as {
    avg_score: number | null;
  };

  const leadsByType = db
    .prepare("SELECT product_type, COUNT(*) as count FROM leads GROUP BY product_type")
    .all();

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
      avgScore: avgScoreRow.avg_score || 0,
      leadsByType,
    },
    recentCibil,
    recentLeads,
  });
}
