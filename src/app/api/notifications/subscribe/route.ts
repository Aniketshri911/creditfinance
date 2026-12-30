import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getClientIp } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const subscriber_key = String(body.subscriber_key || "").trim();
    const permission = String(body.permission || "granted").trim();
    const user_agent = String(req.headers.get("user-agent") || "").slice(0, 250);
    const ip_address = getClientIp(req);
    const created_at = new Date().toISOString();

    if (!subscriber_key) {
      return NextResponse.json({ error: "Missing subscriber key" }, { status: 400 });
    }

    const db = getDb();
    db.prepare(
      `INSERT INTO push_subscribers (subscriber_key, permission, user_agent, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(subscriber_key) DO UPDATE SET permission = excluded.permission`
    ).run(subscriber_key, permission, user_agent, ip_address, created_at);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Push subscribe error:", err);
    return NextResponse.json({ error: "Failed to save subscription" }, { status: 500 });
  }
}
