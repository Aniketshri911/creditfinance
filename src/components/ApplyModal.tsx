"use client";

import { useState } from "react";
import { X, CheckCircle2, ShieldCheck, Loader2, ExternalLink } from "lucide-react";

export interface ApplyProductTarget {
  id?: number | null;
  type: "credit_card" | "loan" | "insurance" | "saving_account" | "investment" | "general";
  name: string;
  provider?: string;
}

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    pan?: string;
    cibil_score?: number;
    cibil_check_id?: number;
    monthly_income?: number;
  };
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(prefill?.full_name || "");
  const [mobile, setMobile] = useState(prefill?.mobile || "");
  const [email, setEmail] = useState(prefill?.email || "");
  const [pan, setPan] = useState(prefill?.pan || "");
  const [city, setCity] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState(String(prefill?.monthly_income || 50000));
  const [loanAmount, setLoanAmount] = useState(product?.type === "loan" ? "500000" : "0");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");
  const [subId, setSubId] = useState("");
  const [redirectUrl, setRedirectUrl] = useState("");

  if (!product) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;

    const cleanMobile = mobile.replace(/\D/g, "");
    const cleanPan = pan.trim().toUpperCase();
    const cleanEmail = email.trim();

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!PAN_REGEX.test(cleanPan)) {
      setError("Please enter a valid PAN number in AAAAA0000A format (e.g. ABCDE1234F).");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          mobile: cleanMobile,
          email: cleanEmail,
          pan: cleanPan,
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
        setSubId(data.sub_id || "");
        if (data.redirect_url) {
          setRedirectUrl(data.redirect_url);
          window.open(data.redirect_url, "_blank", "noopener,noreferrer");
        }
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
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                <p className="text-xs text-slate-500">Application Reference ID</p>
                <p className="text-lg font-mono font-bold text-[#0B5FFF]">{submittedRef}</p>
                {subId && (
                  <p className="text-[11px] font-mono text-slate-500">Tracking Sub ID: {subId}</p>
                )}
              </div>
              {redirectUrl && (
                <button
                  type="button"
                  onClick={() => window.open(redirectUrl, "_blank", "noopener,noreferrer")}
                  className="mt-4 w-full bg-[#00A86B] hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-xl transition inline-flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  Continue to Partner Offer <ExternalLink className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="mt-3 w-full bg-[#0B5FFF] hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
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
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10-digit mobile"
                    maxLength={10}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Number *</label>
                  <input
                    required
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10))}
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    pattern="[A-Z]{5}[0-9]{4}[A-Z]"
                    title="Enter valid PAN in AAAAA0000A format"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm uppercase font-mono focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. New Delhi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                  />
                </div>
                {product.type === "loan" && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Loan Amount (₹)</label>
                    <input
                      type="number"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                    />
                  </div>
                )}
              </div>

              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0B5FFF] hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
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
