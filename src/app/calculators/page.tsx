import { getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EmiCalculator } from "@/components/EmiCalculator";
import { NavButton } from "@/components/NavButton";
import { Gauge, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default function CalculatorsPage() {
  const settings = getSiteSettings();
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 space-y-10">
        <div className="bg-gradient-to-r from-[#EEF5FF] to-[#ECFDF5] rounded-3xl p-6 sm:p-10 border border-blue-100">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0B5FFF] bg-white px-3 py-1 rounded-full mb-3">
            Financial Planning Tools
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
            Loan EMI &amp; Eligibility Calculators
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
            Calculate your exact monthly EMI, total interest outgo, and check your CIBIL-based loan eligibility before applying.
          </p>
        </div>

        <EmiCalculator />

        <div className="bg-[#0F2341] text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-2xl font-bold">Want to know your exact eligible loan amount?</h2>
            <p className="text-sm text-blue-100 mt-1">
              Check your Free CIBIL Score in 30 seconds to unlock pre-approved interest rates.
            </p>
          </div>
          <NavButton
            href="/cibil-score"
            className="inline-flex items-center gap-2 bg-[#00A86B] hover:bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl transition text-sm shrink-0"
          >
            <Gauge className="w-4 h-4" /> Check Free CIBIL <ArrowRight className="w-4 h-4" />
          </NavButton>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
