"use client";

import Link from "next/link";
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

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top Utility Strip (inspired by Paisabazaar & BankBazaar) */}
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
            <a
              href={`tel:${settings.phone}`}
              className="hidden md:flex items-center gap-1 hover:text-white transition"
            >
              <Phone className="w-3 h-3" />
              {settings.phone}
            </a>
            <Link href="/track-application" className="hover:text-white transition font-medium">
              Track Application
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-1 text-blue-300 hover:text-blue-200 font-semibold transition"
            >
              <Lock className="w-3 h-3" />
              Admin
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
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
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-700">
          <Link href="/credit-cards" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Credit Cards <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link href="/loans" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Loans <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link href="/insurance" className="hover:text-[#0B5FFF] transition flex items-center gap-1">
            Insurance <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link href="/calculators" className="hover:text-[#0B5FFF] transition">
            Calculators
          </Link>
          <Link href="/about" className="hover:text-[#0B5FFF] transition">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-[#0B5FFF] transition">
            Contact
          </Link>
        </nav>

        {/* Right CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/cibil-score"
            className="inline-flex items-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full shadow-sm transition"
          >
            <Gauge className="w-4 h-4" />
            <span>Free CIBIL Score</span>
            <span className="hidden sm:inline-block bg-emerald-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold">
              FREE
            </span>
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 text-sm font-semibold text-slate-700">
          <Link href="/cibil-score" onClick={() => setMobileOpen(false)} className="block py-2 text-[#0B5FFF]">
            Check Free CIBIL Score
          </Link>
          <Link href="/credit-cards" onClick={() => setMobileOpen(false)} className="block py-2">
            Credit Cards
          </Link>
          <Link href="/loans" onClick={() => setMobileOpen(false)} className="block py-2">
            Personal, Home &amp; Business Loans
          </Link>
          <Link href="/insurance" onClick={() => setMobileOpen(false)} className="block py-2">
            Term, Health &amp; Motor Insurance
          </Link>
          <Link href="/calculators" onClick={() => setMobileOpen(false)} className="block py-2">
            EMI &amp; Eligibility Calculators
          </Link>
          <Link href="/track-application" onClick={() => setMobileOpen(false)} className="block py-2">
            Track Application
          </Link>
          <Link href="/about" onClick={() => setMobileOpen(false)} className="block py-2">
            About Us
          </Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)} className="block py-2">
            Contact Us
          </Link>
          <Link href="/admin" onClick={() => setMobileOpen(false)} className="block py-2 text-blue-600">
            Admin Panel
          </Link>
        </div>
      )}
    </header>
  );
}
