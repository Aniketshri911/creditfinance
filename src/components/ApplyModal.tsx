"use client";

import { useState } from "react";
import { X, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";

export interface ApplyProductTarget {
  id?: number | null;
  type: "credit_card" | "loan" | "insurance" | "saving_account" | "investment" | "general";
  name: string;
  provider?: string;
}

export function ApplyModal({
  product,
  prefill,
  onClose,
}: {
  product: ApplyProductTarget | null;
  prefill?: {
    full_name?: string;
    mobile?: string;
    email?: string;
    cibil_score?: number;
    cibil_check_id?: number;
    monthly_income?: number;
  };
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(prefill?.full_name || "");
  const [mobile, setMobile] = useState(prefill?.mobile || "");
  const [email, setEmail] = useState(prefill?.email || "");
  const [city, setCity] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState(String(prefill?.monthly_income || 50000));
  const [loanAmount, setLoanAmount] = useState(product?.type === "loan" ? "500000" : "0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");

  if (!product) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          city,
          product_type: product.type,
          product_id: product.id || null,
          product_name: product.name,
          cibil_score: prefill?.cibil_score || null,
          cibil_check_id: prefill?.cibil_check_id || null,
          monthly_income: Number(monthlyIncome || 0),
          loan_amount: Number(loanAmount || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
      } else {
        setSubmittedRef(data.lead.reference_id);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100">
        <div className="bg-gradient-to-r from-[#0B5FFF] to-[#1D4ED8] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <p className="text-xs uppercase tracking-wider text-blue-100 font-semibold">
              {product.provider || "Credit Finance"} • Quick Application
            </p>
            <h3 className="text-lg font-bold leading-snug">{product.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRef ? (
            <div className="text-center py-4">
              <CheckCircle2 className="w-14 h-14 text-[#00A86B] mx-auto mb-3" />
              <h4 className="text-xl font-bold text-slate-900">Application Received!</h4>
              <p className="text-sm text-slate-600 mt-1">
                Our certified advisor will reach out shortly for your{" "}
                <span className="font-semibold text-slate-800">{product.name}</span>.
              </p>
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-xs text-slate-500">Application Reference ID</p>
                <p className="text-lg font-mono font-bold text-[#0B5FFF]">{submittedRef}</p>
              </div>
              <button
                onClick={onClose}
                className="mt-6 w-full bg-[#0B5FFF] hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {prefill?.cibil_score && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs">
                  <span className="font-medium text-emerald-800">Attached CIBIL Score</span>
                  <span className="font-bold text-emerald-700 text-sm">{prefill.cibil_score} / 900</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Mumbai"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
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
              </div>

              {product.type === "loan" && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Required Loan Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              )}

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0B5FFF] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Submitting..." : "Submit Application"}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00A86B]" />
                100% Secure • Zero Spam Guarantee
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
