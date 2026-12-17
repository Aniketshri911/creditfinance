"use client";

import { useState } from "react";
import {
  Gauge,
  Menu,
  X,
  Phone,
  ChevronDown,
  ShieldCheck,
  Lock,
} from "lucide-react";
import type { SiteSettings } from "@/lib/queries";
import { NavButton } from "./NavButton";

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="bg-slate-900 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Soft Enquiry • Zero CIBIL Impact
            </span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="hidden sm:inline text-slate-300">{settings.tagline}</span>
          </div>
          <div className="flex items-center gap-4">
            <NavButton
              href={`tel:${settings.phone}`}
              className="hidden md:flex items-center gap-1 hover:text-white transition"
            >
              <Phone className="w-3 h-3" />
              {settings.phone}
            </NavButton>
            <NavButton href="/track-application" className="hover:text-white transition font-medium">
              Track Application
            </NavButton>
            <NavButton
              href="/admin"
              className="flex items-center gap-1 text-blue-300 hover:text-blue-200 font-semibold transition"
            >
              <Lock className="w-3 h-3" />
              Admin
            </NavButton>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <NavButton href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B5FFF] to-[#1D4ED8] flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
            CF
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              {settings.brand_name || "Credit Finance"}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#00A86B] -mt-1">
              Smart Credit &amp; Protection
            </span>
          </div>
        </NavButton>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-semibold text-slate-700">
          <NavButton href="/credit-cards" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Credit Cards <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </NavButton>
          <NavButton href="/loans" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Loans <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </NavButton>
          <NavButton href="/insurance" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Insurance <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </NavButton>
          <NavButton href="/saving-accounts" className="hover:text-[#0B5FFF] transition">
            Saving Account
          </NavButton>
          <NavButton href="/investments" className="hover:text-[#0B5FFF] transition">
            Investment
          </NavButton>
          <NavButton href="/calculators" className="hover:text-[#0B5FFF] transition">
            Calculators
          </NavButton>
          <NavButton href="/#about" className="hover:text-[#0B5FFF] transition">
            About Us
          </NavButton>
          <NavButton href="/contact" className="hover:text-[#0B5FFF] transition">
            Contact
          </NavButton>
        </nav>

        <div className="flex items-center gap-3">
          <NavButton
            href="/cibil-score"
            className="inline-flex items-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full shadow-sm transition"
          >
            <Gauge className="w-4 h-4" />
            <span>Free CIBIL Score</span>
            <span className="hidden sm:inline-block bg-emerald-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold">
              FREE
            </span>
          </NavButton>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 text-sm font-semibold text-slate-700 flex flex-col items-start">
          <NavButton href="/cibil-score" onClick={() => setMobileOpen(false)} className="w-full py-2 text-[#0B5FFF]">
            Check Free CIBIL Score
          </NavButton>
          <NavButton href="/credit-cards" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Credit Cards
          </NavButton>
          <NavButton href="/loans" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Personal, Home &amp; Business Loans
          </NavButton>
          <NavButton href="/insurance" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Term, Health &amp; Motor Insurance
          </NavButton>
          <NavButton href="/saving-accounts" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Saving Account
          </NavButton>
          <NavButton href="/investments" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Investment (Mutual Funds &amp; Demat)
          </NavButton>
          <NavButton href="/calculators" onClick={() => setMobileOpen(false)} className="w-full py-2">
            EMI &amp; Eligibility Calculators
          </NavButton>
          <NavButton href="/track-application" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Track Application
          </NavButton>
          <NavButton href="/#about" onClick={() => setMobileOpen(false)} className="w-full py-2">
            About Us
          </NavButton>
          <NavButton href="/contact" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Contact Us
          </NavButton>
          <NavButton href="/admin" onClick={() => setMobileOpen(false)} className="w-full py-2 text-blue-600">
            Admin Panel
          </NavButton>
        </div>
      )}
    </header>
  );
}
