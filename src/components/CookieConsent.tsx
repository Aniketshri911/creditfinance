"use client";

import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )cf_cookie_consent=([^;]*)/);
    if (!match) {
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  function respond(choice: "accepted" | "declined") {
    document.cookie = `cf_cookie_consent=${choice}; max-age=${60 * 60 * 24 * 365}; path=/; SameSite=Lax`;
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-md z-40 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-4 flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <Cookie className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-200 leading-relaxed">
          We use cookies to improve your browsing experience, remember your preferences, and match you with the best Credit Card, Loan &amp; Insurance offers.
        </p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => respond("declined")}
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => respond("accepted")}
          className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#00A86B] hover:bg-emerald-600 text-white cursor-pointer"
        >
          Accept Cookies
        </button>
      </div>
    </div>
  );
}
