"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Gauge, X, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

export function WelcomeCibilPopup() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/cibil-score")) return;
    const seen = document.cookie.match(/(?:^|; )cf_welcome_seen=([^;]*)/);
    if (!seen) {
      const t = setTimeout(() => setOpen(true), 1500);
      return () => clearTimeout(t);
    }
  }, [pathname]);

  function dismiss() {
    document.cookie = `cf_welcome_seen=1; max-age=${60 * 60 * 24 * 7}; path=/; SameSite=Lax`;
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 relative">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-gradient-to-br from-[#0B5FFF] via-[#1D4ED8] to-[#0F2341] p-6 text-white text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-emerald-400 text-slate-950 text-[10px] font-extrabold px-3 py-1 rounded-full">
            <Sparkles className="w-3 h-3" /> FREE CIBIL REPORT WORTH ₹1,200
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mx-auto">
            <Gauge className="w-7 h-7 text-white" />
          </div>
          <h3 className="font-serif text-2xl font-bold leading-snug">
            Check Your Free CIBIL Score
          </h3>
          <p className="text-xs text-blue-100">
            Unlock pre-approved Credit Cards, Loans &amp; Insurance in 30 seconds — zero impact on your score.
          </p>
        </div>

        <div className="p-6 space-y-3">
          <button
            type="button"
            onClick={() => {
              dismiss();
              router.push("/cibil-score");
            }}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-blue-600/20 cursor-pointer"
          >
            Check Free CIBIL Score <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={dismiss}
            className="w-full text-xs font-semibold text-slate-500 hover:text-slate-700 py-1.5 cursor-pointer"
          >
            Maybe Later
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00A86B]" />
            100% Soft Enquiry • Zero Spam
          </p>
        </div>
      </div>
    </div>
  );
}
