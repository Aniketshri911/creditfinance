import Link from "next/link";
import { ShieldCheck, Lock, Phone, Mail, MapPin } from "lucide-react";
import type { SiteSettings } from "@/lib/queries";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-[#0B1A33] text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0B5FFF] flex items-center justify-center text-white font-extrabold text-lg">
                CF
              </div>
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

          {/* Credit & Loans */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Credit &amp; Loans</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/cibil-score" className="hover:text-white transition">Free CIBIL Score Check</Link></li>
              <li><Link href="/credit-cards" className="hover:text-white transition">Compare Credit Cards</Link></li>
              <li><Link href="/credit-cards?category=Lifetime+Free" className="hover:text-white transition">Lifetime Free Cards</Link></li>
              <li><Link href="/loans?category=Personal+Loan" className="hover:text-white transition">Personal Loan</Link></li>
              <li><Link href="/loans?category=Home+Loan" className="hover:text-white transition">Home Loan</Link></li>
              <li><Link href="/loans?category=Business+Loan" className="hover:text-white transition">Business Loan</Link></li>
            </ul>
          </div>

          {/* Insurance & Tools */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Insurance &amp; Tools</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/insurance?category=Term+Life" className="hover:text-white transition">Term Life Insurance</Link></li>
              <li><Link href="/insurance?category=Health+Insurance" className="hover:text-white transition">Health Insurance</Link></li>
              <li><Link href="/insurance?category=Motor+Insurance" className="hover:text-white transition">Car &amp; Bike Insurance</Link></li>
              <li><Link href="/calculators" className="hover:text-white transition">EMI Calculator</Link></li>
              <li><Link href="/track-application" className="hover:text-white transition">Track Application</Link></li>
              <li><Link href="/admin" className="hover:text-white transition text-blue-300">Admin CMS Portal</Link></li>
            </ul>
          </div>

          {/* Contact */}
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
            <Link href="/about" className="hover:text-slate-300">About</Link>
            <Link href="/contact" className="hover:text-slate-300">Contact &amp; Grievance</Link>
            <Link href="/cibil-score" className="hover:text-slate-300">Check CIBIL</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
