"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, X } from "lucide-react";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushNotificationPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {});

    const dismissed = document.cookie.match(/(?:^|; )cf_push_prompted=([^;]*)/);
    if (Notification.permission === "default" && !dismissed) {
      const t = setTimeout(() => setVisible(true), 4500);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  function dismiss() {
    document.cookie = `cf_push_prompted=1; max-age=${60 * 60 * 24 * 14}; path=/; SameSite=Lax`;
    setVisible(false);
  }

  async function enableNotifications() {
    try {
      const permission = await Notification.requestPermission();
      document.cookie = `cf_push_prompted=1; max-age=${60 * 60 * 24 * 365}; path=/; SameSite=Lax`;
      setVisible(false);

      if (permission === "granted") {
        let key = localStorage.getItem("cf_sub_key");
        if (!key) {
          key = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
          localStorage.setItem("cf_sub_key", key);
        }

        const reg = await navigator.serviceWorker.ready;
        let subscription: PushSubscription | null = null;
        try {
          const vapidRes = await fetch("/api/notifications/vapid");
          const vapidData = await vapidRes.json();
          if (vapidData.publicKey && "pushManager" in reg) {
            subscription = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapidData.publicKey),
            });
          }
        } catch {}

        await fetch("/api/notifications/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subscriber_key: key,
            permission,
            subscription: subscription ? subscription.toJSON() : null,
          }),
        });

        reg.showNotification("Credit Finance Alerts Enabled", {
          body: "You will now receive instant CIBIL score updates and pre-approved loan/card offers.",
          icon: "/cf-logo.png",
        });
      }
    } catch {
      setVisible(false);
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed top-16 sm:top-20 right-3 left-3 sm:left-auto sm:right-5 sm:max-w-sm z-40 bg-white rounded-2xl shadow-2xl border border-blue-100 p-4 flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B5FFF] flex items-center justify-center shrink-0">
        <Bell className="w-5 h-5" />
      </div>
      <div className="flex-1 text-xs">
        <div className="flex items-start justify-between gap-2">
          <p className="font-bold text-slate-900 text-sm">Get Instant Offer &amp; CIBIL Alerts</p>
          <button type="button" onClick={dismiss} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-slate-500 mt-1 leading-relaxed">
          Enable notifications for free CIBIL score updates &amp; pre-approved Credit Card / Loan offers.
        </p>
        <div className="flex items-center gap-2 mt-3">
          <button
            type="button"
            onClick={enableNotifications}
            className="px-3.5 py-1.5 rounded-xl bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold cursor-pointer"
          >
            Allow Notifications
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
          >
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
}
