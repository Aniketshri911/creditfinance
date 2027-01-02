import webpush from "web-push";
import { getDb } from "./db";

export function getVapidKeys(): { publicKey: string; privateKey: string } {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    };
  }

  const db = getDb();
  const pubRow = db
    .prepare("SELECT value FROM site_settings WHERE key = 'vapid_public_key' LIMIT 1")
    .get() as { value: string } | undefined;
  const privRow = db
    .prepare("SELECT value FROM site_settings WHERE key = 'vapid_private_key' LIMIT 1")
    .get() as { value: string } | undefined;

  if (pubRow?.value && privRow?.value) {
    return { publicKey: pubRow.value, privateKey: privRow.value };
  }

  const keys = webpush.generateVAPIDKeys();
  const upsert = db.prepare(
    "INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  upsert.run("vapid_public_key", keys.publicKey);
  upsert.run("vapid_private_key", keys.privateKey);
  return keys;
}

export function getConfiguredWebPush() {
  const { publicKey, privateKey } = getVapidKeys();
  webpush.setVapidDetails("mailto:info@creditfinance.in", publicKey, privateKey);
  return webpush;
}
