"use client";

import { useEffect, useState } from "react";
import { Cookie, Settings2, X } from "lucide-react";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [attributionEnabled, setAttributionEnabled] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|; )cf_cookie_consent=([^;]*)/);
    if (!match) {
      const t = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(t);
    }
  }, []);

  function saveConsent(
    status: "accepted" | "rejected" | "custom",
    prefs: { essential: boolean; attribution: boolean; analytics: boolean }
  ) {
    const maxAge = 60 * 60 * 24 * 365;
    document.cookie = `cf_cookie_consent=${status}; max-age=${maxAge}; path=/; SameSite=Lax`;
    document.cookie = `cf_cookie_prefs=${encodeURIComponent(JSON.stringify(prefs))}; max-age=${maxAge}; path=/; SameSite=Lax`;
    setManageOpen(false);
    setVisible(false);
  }

  if (!visible && !manageOpen) return null;

  return (
    <>
      {visible && !manageOpen && (
        <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-lg z-40 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700 p-4 flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <Cookie className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-200 leading-relaxed">
              <p className="font-bold text-white mb-0.5">We Value Your Privacy</p>
              <p>
                We use cookies to improve your browsing experience, personalize Credit Card, Loan &amp; Insurance offers, and measure campaign performance.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 border border-slate-600 hover:bg-slate-800 cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" /> Manage Settings
            </button>
            <button
              type="button"
              onClick={() =>
                saveConsent("rejected", { essential: true, attribution: false, analytics: false })
              }
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 cursor-pointer"
            >
              Reject All
            </button>
            <button
              type="button"
              onClick={() =>
                saveConsent("accepted", { essential: true, attribution: true, analytics: true })
              }
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#00A86B] hover:bg-emerald-600 text-white cursor-pointer"
            >
              Accept All
            </button>
          </div>
        </div>
      )}

      {manageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-[#0B5FFF]" />
                <h3 className="font-bold text-slate-900 text-sm">Manage Cookie Settings</h3>
              </div>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-start justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <p className="font-bold text-slate-900">Essential Cookies</p>
                  <p className="text-slate-500 mt-0.5">Required for security, forms, and core website functionality.</p>
                </div>
                <span className="text-[11px] font-bold text-[#00A86B] shrink-0">Always Active</span>
              </div>

              <label className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer">
                <div>
                  <p className="font-bold text-slate-900">Attribution &amp; Offer Matching</p>
                  <p className="text-slate-500 mt-0.5">Remembers campaign source &amp; matches relevant pre-approved offers.</p>
                </div>
                <input
                  type="checkbox"
                  checked={attributionEnabled}
                  onChange={(e) => setAttributionEnabled(e.target.checked)}
                  className="mt-1 accent-[#0B5FFF] w-4 h-4 shrink-0"
                />
              </label>

              <label className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer">
                <div>
                  <p className="font-bold text-slate-900">Analytics &amp; Experience</p>
                  <p className="text-slate-500 mt-0.5">Helps us improve page speed and user journey.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 accent-[#0B5FFF] w-4 h-4 shrink-0"
                />
              </label>
            </div>

            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  saveConsent("rejected", { essential: true, attribution: false, analytics: false })
                }
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 cursor-pointer"
              >
                Reject All
              </button>
              <button
                type="button"
                onClick={() =>
                  saveConsent("custom", {
                    essential: true,
                    attribution: attributionEnabled,
                    analytics: analyticsEnabled,
                  })
                }
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0B5FFF] text-white cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
