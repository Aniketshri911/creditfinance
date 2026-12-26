"use client";

import { useState } from "react";
import {
  Gauge,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowRight,
  CreditCard,
  Banknote,
  HeartHandshake,
  TrendingUp,
  Check,
  Sparkles,
  Landmark,
} from "lucide-react";
import type { CibilCheckRecord, ProductItem } from "@/lib/queries";
import { CibilGauge } from "./CibilGauge";
import { ApplyModal, type ApplyProductTarget } from "./ApplyModal";
import { getAttribution } from "./UtmTracker";

interface MatchedBundle {
  cards: ProductItem[];
  loans: ProductItem[];
  insurance: ProductItem[];
  savingAccounts?: ProductItem[];
  investments?: ProductItem[];
}

export function CibilClientPage() {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [dob, setDob] = useState("1995-06-15");
  const [employmentType, setEmploymentType] = useState("Salaried");
  const [monthlyIncome, setMonthlyIncome] = useState("65000");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [report, setReport] = useState<CibilCheckRecord | null>(null);
  const [matched, setMatched] = useState<MatchedBundle | null>(null);
  const [offerTab, setOfferTab] = useState<"credit_card" | "loan" | "insurance" | "saving_account" | "investment">("credit_card");
  const [applyTarget, setApplyTarget] = useState<ApplyProductTarget | null>(null);

  async function handleCheckScore(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const attr = getAttribution();
    try {
      const res = await fetch("/api/cibil", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          pan: pan.toUpperCase(),
          dob,
          employment_type: employmentType,
          monthly_income: Number(monthlyIncome || 50000),
          ...attr,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not fetch CIBIL score.");
      } else {
        setReport(data.check);
        setMatched(data.matched);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const activeList =
    !matched
      ? []
      : offerTab === "credit_card"
      ? matched.cards
      : offerTab === "loan"
      ? matched.loans
      : offerTab === "saving_account"
      ? matched.savingAccounts || []
      : offerTab === "investment"
      ? matched.investments || []
      : matched.insurance;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {!report ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-[#00A86B] text-xs font-extrabold px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> FREE CIBIL REPORT WORTH ₹1,200
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
              Check Your Free CIBIL Score in 30 Seconds
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Get your live credit score, utilization breakdown, and unlock pre-approved Credit Cards, Personal Loans &amp; Insurance tailored to your profile.
            </p>

            <div className="bg-[#F4F8FF] border border-blue-100 rounded-2xl p-5 space-y-3 text-xs sm:text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#00A86B] shrink-0" />
                <span><strong>Zero Score Impact:</strong> 100% soft credit enquiry</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#00A86B] shrink-0" />
                <span><strong>Matched Offers:</strong> Instant Cards, Loans &amp; Insurance</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#00A86B] shrink-0" />
                <span><strong>Bank-Grade Security:</strong> 256-bit SSL encrypted</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B5FFF] flex items-center justify-center">
                <Gauge className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Enter Details to Fetch Your Score</h2>
                <p className="text-xs text-slate-500">PAN is used only to match your credit profile securely</p>
              </div>
            </div>

            <form
              onSubmit={handleCheckScore}
              onPaste={(e) => e.preventDefault()}
              onCopy={(e) => e.preventDefault()}
              onCut={(e) => e.preventDefault()}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name (as per PAN) *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile"
                    maxLength={10}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Number *</label>
                  <input
                    required
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    autoCapitalize="characters"
                    style={{ textTransform: "uppercase" }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase font-mono focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Employment Type</label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed</option>
                    <option value="Business Owner">Business Owner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email ID *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-500 pt-1">
                <input type="checkbox" required defaultChecked className="mt-0.5 accent-[#0B5FFF]" />
                <span>
                  I authorize Credit Finance to fetch my credit report via soft enquiry and show matched Credit Card, Loan &amp; Insurance offers.
                </span>
              </label>

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0B5FFF] hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-lg shadow-blue-600/20 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Fetching Your CIBIL Report..." : "Show My Free CIBIL Score"}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00A86B]" />
                Zero Spam Guarantee • Instant Results
              </p>
            </form>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="bg-gradient-to-br from-[#F4F8FF] via-white to-[#ECFDF5] rounded-3xl border border-blue-100 p-6 sm:p-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#00A86B]">
                  Live Credit Report
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  Hello {report.full_name}, Here is Your Credit Health Report
                </h1>
              </div>
              <button
                onClick={() => {
                  setReport(null);
                  setMatched(null);
                }}
                className="text-xs font-bold text-[#0B5FFF] bg-white border border-blue-200 px-4 py-2 rounded-xl hover:bg-blue-50 transition self-start cursor-pointer"
              >
                Check Another PAN
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-6">
              <div className="lg:col-span-4 flex justify-center bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs">
                <CibilGauge score={report.score} />
              </div>

              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
                  <span className="text-xs text-slate-500">On-Time Payments</span>
                  <p className="text-2xl font-extrabold text-[#00A86B] mt-1">
                    {report.payment_history_pct}%
                  </p>
                  <span className="text-[11px] text-slate-400">High Impact</span>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
                  <span className="text-xs text-slate-500">Credit Utilization</span>
                  <p className="text-2xl font-extrabold text-[#0B5FFF] mt-1">
                    {report.utilization_pct}%
                  </p>
                  <span className="text-[11px] text-slate-400">Keep under 30%</span>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
                  <span className="text-xs text-slate-500">Credit Age</span>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {report.credit_age_years} Yrs
                  </p>
                  <span className="text-[11px] text-slate-400">Medium Impact</span>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
                  <span className="text-xs text-slate-500">Active Accounts</span>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {report.active_accounts}
                  </p>
                  <span className="text-[11px] text-slate-400">Cards &amp; Loans</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00A86B] uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" /> Unlocked Based on Your {report.score} Score
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  Recommended Credit Cards, Loans &amp; Insurance
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setOfferTab("credit_card")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    offerTab === "credit_card"
                      ? "bg-[#0B5FFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Credit Cards ({matched?.cards.length || 0})
                </button>
                <button
                  onClick={() => setOfferTab("loan")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    offerTab === "loan"
                      ? "bg-[#0B5FFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" /> Loans ({matched?.loans.length || 0})
                </button>
                <button
                  onClick={() => setOfferTab("insurance")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    offerTab === "insurance"
                      ? "bg-[#0B5FFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <HeartHandshake className="w-3.5 h-3.5" /> Insurance ({matched?.insurance.length || 0})
                </button>
                <button
                  onClick={() => setOfferTab("saving_account")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    offerTab === "saving_account"
                      ? "bg-[#0B5FFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Landmark className="w-3.5 h-3.5" /> Saving Accounts ({matched?.savingAccounts?.length || 0})
                </button>
                <button
                  onClick={() => setOfferTab("investment")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    offerTab === "investment"
                      ? "bg-[#0B5FFF] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" /> Investments ({matched?.investments?.length || 0})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeList.map((item) => {
                const isEligible = report.score >= item.min_cibil;
                return (
                  <div
                    key={item.id}
                    className={`bg-white rounded-2xl border p-6 flex flex-col justify-between transition ${
                      isEligible
                        ? "border-emerald-200 shadow-sm hover:shadow-lg"
                        : "border-slate-200 opacity-85"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-bold uppercase text-slate-500">
                          {item.provider}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            isEligible
                              ? "bg-emerald-50 text-[#00A86B] border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {isEligible ? "Pre-Qualified" : `Needs ${item.min_cibil}+`}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                      <div className="grid grid-cols-2 gap-3 my-4 bg-slate-50 rounded-xl p-3 text-xs">
                        <div>
                          <span className="text-slate-400 block">Rate / Fee</span>
                          <span className="font-bold text-slate-900">{item.rate_or_fee}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Cover / Benefit</span>
                          <span className="font-bold text-slate-900">{item.max_amount_or_cover}</span>
                        </div>
                      </div>

                      <ul className="space-y-2 mb-5">
                        {item.features.slice(0, 3).map((f, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                            <Check className="w-4 h-4 text-[#00A86B] shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      onClick={() =>
                        setApplyTarget({
                          id: item.id,
                          type: item.type,
                          name: item.name,
                          provider: item.provider,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-xl transition cursor-pointer"
                    >
                      {isEligible ? "Apply with 1-Click" : "Request Advisor Call"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <ApplyModal
            product={applyTarget}
            prefill={{
              full_name: report.full_name,
              mobile: report.mobile,
              email: report.email,
              pan: report.pan,
              cibil_score: report.score,
              cibil_check_id: report.id,
              monthly_income: report.monthly_income,
            }}
            onClose={() => setApplyTarget(null)}
          />
        </div>
      )}
    </div>
  );
}
