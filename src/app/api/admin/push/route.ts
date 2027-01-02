import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getConfiguredWebPush } from "@/lib/vapid";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const subscribersCount = (
    db.prepare("SELECT COUNT(*) as c FROM push_subscribers WHERE permission = 'granted'").get() as {
      c: number;
    }
  ).c;
  const campaigns = db.prepare("SELECT * FROM push_campaigns ORDER BY id DESC LIMIT 30").all();

  return NextResponse.json({ ok: true, subscribersCount, campaigns });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const messageBody = String(body.body || "").trim();
    const url = String(body.url || "/cibil-score").trim() || "/";

    if (!title || !messageBody) {
      return NextResponse.json({ error: "Title and message are required." }, { status: 400 });
    }

    const db = getDb();
    const subscribers = db
      .prepare("SELECT id, subscription_json FROM push_subscribers WHERE permission = 'granted' AND subscription_json != ''")
      .all() as { id: number; subscription_json: string }[];

    const wp = getConfiguredWebPush();
    const payload = JSON.stringify({ title, body: messageBody, url });

    let sent = 0;
    let failed = 0;

    for (const sub of subscribers) {
      try {
        const parsed = JSON.parse(sub.subscription_json);
        await wp.sendNotification(parsed, payload);
        sent++;
      } catch (err: unknown) {
        failed++;
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          db.prepare("DELETE FROM push_subscribers WHERE id = ?").run(sub.id);
        }
      }
    }

    db.prepare(
      "INSERT INTO push_campaigns (title, body, url, sent_count, failed_count, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(title, messageBody, url, sent, failed, new Date().toISOString());

    return NextResponse.json({ ok: true, sent, failed, total: subscribers.length });
  } catch (err) {
    console.error("Admin push error:", err);
    return NextResponse.json({ error: "Failed to send push notification." }, { status: 500 });
  }
}
