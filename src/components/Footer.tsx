import { ShieldCheck, Lock, Phone, Mail, MapPin } from "lucide-react";
import type { SiteSettings } from "@/lib/queries";
import { NavButton } from "./NavButton";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-[#0B1A33] text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/cf-logo.png"
                alt={settings.brand_name || "Credit Finance"}
                className="h-9 w-auto object-contain bg-white rounded-lg p-1"
              />
              <div>
                <span className="text-xl font-extrabold text-white">
                  {settings.brand_name || "Credit Finance"}
                </span>
                <p className="text-xs text-emerald-400 font-medium">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 max-w-md">
              {settings.footer_disclaimer}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" /> 256-Bit SSL Secured
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg text-blue-300">
                <Lock className="w-3.5 h-3.5" /> Zero Spam Policy
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Credit &amp; Loans</h4>
            <ul className="space-y-2.5 text-xs">
              <li><NavButton href="/cibil-score" className="hover:text-white transition">Free CIBIL Score Check</NavButton></li>
              <li><NavButton href="/credit-cards" className="hover:text-white transition">Compare Credit Cards</NavButton></li>
              <li><NavButton href="/credit-cards?category=Lifetime+Free" className="hover:text-white transition">Lifetime Free Cards</NavButton></li>
              <li><NavButton href="/loans?category=Personal+Loan" className="hover:text-white transition">Personal Loan</NavButton></li>
              <li><NavButton href="/loans?category=Home+Loan" className="hover:text-white transition">Home Loan</NavButton></li>
              <li><NavButton href="/saving-accounts" className="hover:text-white transition">Saving Accounts</NavButton></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Insurance &amp; Investments</h4>
            <ul className="space-y-2.5 text-xs">
              <li><NavButton href="/insurance?category=Term+Life" className="hover:text-white transition">Term Life Insurance</NavButton></li>
              <li><NavButton href="/insurance?category=Health+Insurance" className="hover:text-white transition">Health Insurance</NavButton></li>
              <li><NavButton href="/investments" className="hover:text-white transition">Mutual Funds &amp; Demat</NavButton></li>
              <li><NavButton href="/calculators" className="hover:text-white transition">EMI Calculator</NavButton></li>
              <li><NavButton href="/track-application" className="hover:text-white transition">Track Application</NavButton></li>
              <li><NavButton href="/admin" className="hover:text-white transition text-blue-300">Admin CMS Portal</NavButton></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white mb-4">Get in Touch</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>{settings.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.brand_name || "Credit Finance"}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <NavButton href="/#about" className="hover:text-slate-300">About</NavButton>
            <NavButton href="/contact" className="hover:text-slate-300">Contact &amp; Grievance</NavButton>
            <NavButton href="/cibil-score" className="hover:text-slate-300">Check CIBIL</NavButton>
          </div>
        </div>
      </div>
    </footer>
  );
}
