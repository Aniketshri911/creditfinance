"use client";

import { useEffect, useState } from "react";
import {
  Gauge,
  Menu,
  X,
  ChevronDown,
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
      { label: "High-Interest Saving Account", href: "/saving-accounts?category=High+Interest" },
      { label: "Zero Balance Saving Account", href: "/saving-accounts?category=Zero+Balance" },
      { label: "Current Account", href: "/saving-accounts?category=Current+Account" },
    ],
  },
  Investment: {
    href: "/investments",
    items: [
      { label: "Mutual Funds", href: "/investments?category=Mutual+Funds" },
      { label: "Demat Account", href: "/investments?category=Demat+Account" },
      { label: "Fixed Deposit", href: "/investments?category=Fixed+Deposit" },
    ],
  },
};

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onScroll = () => setMobileOpen(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        <NavButton href="/" className="flex items-center shrink-0">
          <img
            src="/cf-logo.png"
            alt={settings.brand_name || "Credit Finance"}
            className="h-8 sm:h-10 w-auto object-contain"
          />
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
                className="hover:text-[#0B5FFF] transition flex items-center gap-1 py-5 whitespace-nowrap"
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
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <NavButton
            href="/cibil-score"
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white text-[11px] sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-full shadow-sm transition whitespace-nowrap"
          >
            <Gauge className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Free CIBIL Score</span>
            <span className="hidden sm:inline-block bg-emerald-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded-full font-extrabold">
              FREE
            </span>
          </NavButton>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 max-h-[calc(100vh-3.5rem)] overflow-y-auto shadow-xl">
          <NavButton
            href="/cibil-score"
            onClick={() => setMobileOpen(false)}
            className="w-full flex items-center justify-center gap-2 bg-[#0B5FFF] text-white font-bold py-3 rounded-xl text-sm mb-3"
          >
            <Gauge className="w-4 h-4" /> Check Free CIBIL Score
          </NavButton>

          {Object.entries(NAV_DROPDOWNS).map(([label, config]) => {
            const isExpanded = mobileSection === label;
            return (
              <div key={label} className="border border-slate-100 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileSection(isExpanded ? null : label)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-bold text-slate-800 bg-slate-50/70"
                >
                  <span>{label}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  />
                </button>
                {isExpanded && (
                  <div className="bg-white divide-y divide-slate-100">
                    {config.items.map((item) => (
                      <NavButton
                        key={item.label}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="w-full px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-[#F4F8FF] hover:text-[#0B5FFF] block"
                      >
                        {item.label}
                      </NavButton>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </header>
    <div className="h-14 sm:h-16 shrink-0" />
    </>
  );
}
