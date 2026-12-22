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

interface NavDropdownItem {
  label: string;
  href: string;
}

const NAV_DROPDOWNS: Record<string, { href: string; items: NavDropdownItem[] }> = {
  "Credit Cards": {
    href: "/credit-cards",
    items: [
      { label: "All Credit Cards", href: "/credit-cards" },
      { label: "Cashback Cards", href: "/credit-cards?category=Cashback" },
      { label: "Lifetime Free Cards", href: "/credit-cards?category=Lifetime+Free" },
      { label: "RuPay UPI Cards", href: "/credit-cards?category=UPI+RuPay" },
      { label: "Utility & Bills Cards", href: "/credit-cards?category=Utility+%26+Bills" },
      { label: "FD Backed Cards", href: "/credit-cards?category=FD+Backed" },
    ],
  },
  Loans: {
    href: "/loans",
    items: [
      { label: "All Loans", href: "/loans" },
      { label: "Personal Loan", href: "/loans?category=Personal+Loan" },
      { label: "Business Loan", href: "/loans?category=Business+Loan" },
      { label: "Home Loan", href: "/loans?category=Home+Loan" },
      { label: "Loan Against Property (LAP)", href: "/loans?category=Loan+Against+Property" },
      { label: "Education Loan", href: "/loans?category=Education+Loan" },
      { label: "Auto Loan", href: "/loans?category=Auto+Loan" },
    ],
  },
  Insurance: {
    href: "/insurance",
    items: [
      { label: "All Insurance Plans", href: "/insurance" },
      { label: "Health Insurance", href: "/insurance?category=Health+Insurance" },
      { label: "Life Insurance", href: "/insurance?category=Life+Insurance" },
      { label: "Term Insurance", href: "/insurance?category=Term+Life" },
      { label: "Motor Insurance", href: "/insurance?category=Motor+Insurance" },
      { label: "Travel Insurance", href: "/insurance?category=Travel+Insurance" },
      { label: "Home Insurance", href: "/insurance?category=Home+Insurance" },
    ],
  },
  "Bank Account": {
    href: "/saving-accounts",
    items: [
      { label: "All Bank Accounts", href: "/saving-accounts" },
      { label: "High-Interest Saving Account", href: "/saving-accounts?category=High+Interest" },
      { label: "Zero Balance Saving Account", href: "/saving-accounts?category=Zero+Balance" },
      { label: "Current Account", href: "/saving-accounts?category=Current+Account" },
    ],
  },
  Investment: {
    href: "/investments",
    items: [
      { label: "All Investments", href: "/investments" },
      { label: "Mutual Funds", href: "/investments?category=Mutual+Funds" },
      { label: "Demat Account", href: "/investments?category=Demat+Account" },
      { label: "Fixed Deposit", href: "/investments?category=Fixed+Deposit" },
    ],
  },
};

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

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
          {Object.entries(NAV_DROPDOWNS).map(([label, config]) => (
            <div
              key={label}
              className="relative"
              onMouseEnter={() => setOpenMenu(label)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <NavButton
                href={config.href}
                onClick={() => setOpenMenu(openMenu === label ? null : label)}
                className="hover:text-[#0B5FFF] transition flex items-center gap-1 py-5"
              >
                {label} <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </NavButton>

              {openMenu === label && (
                <div className="absolute left-0 top-full -mt-1 w-60 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50">
                  {config.items.map((item) => (
                    <NavButton
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="w-full px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F4F8FF] hover:text-[#0B5FFF] transition block"
                    >
                      {item.label}
                    </NavButton>
                  ))}
                </div>
              )}
            </div>
          ))}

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
            Loans (Personal, Business, Home, LAP, Education, Auto)
          </NavButton>
          <NavButton href="/insurance" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Insurance (Health, Life, Term, Motor, Travel, Home)
          </NavButton>
          <NavButton href="/saving-accounts" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Bank Account (Saving &amp; Current)
          </NavButton>
          <NavButton href="/investments" onClick={() => setMobileOpen(false)} className="w-full py-2">
            Investment (Mutual Funds, Demat &amp; FD)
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
