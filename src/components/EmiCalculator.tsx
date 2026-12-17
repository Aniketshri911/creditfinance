"use client";

import { useState } from "react";
import { Calculator, ArrowRight } from "lucide-react";
import { NavButton } from "./NavButton";

export function EmiCalculator({ compact = false }: { compact?: boolean }) {
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(10.75);
  const [tenureMonths, setTenureMonths] = useState(36);

  const monthlyRate = rate / 12 / 100;
  const emi =
    monthlyRate === 0
      ? amount / tenureMonths
      : (amount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);

  const totalPayable = Math.round(emi * tenureMonths);
  const totalInterest = Math.max(0, totalPayable - amount);
  const principalPct = totalPayable > 0 ? Math.round((amount / totalPayable) * 100) : 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B5FFF] flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Loan EMI Calculator</h3>
            <p className="text-xs text-slate-500">Adjust amount, rate &amp; tenure to plan your monthly EMI</p>
          </div>
        </div>
        {compact && (
          <NavButton
            href="/calculators"
            className="text-xs font-semibold text-[#0B5FFF] hover:underline flex items-center gap-1"
          >
            All Calculators <ArrowRight className="w-3.5 h-3.5" />
          </NavButton>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex justify-between text-sm font-semibold mb-2">
              <span className="text-slate-700">Loan Amount</span>
              <span className="text-[#0B5FFF]">₹{amount.toLocaleString("en-IN")}</span>
            </div>
            <input
              type="range"
              min={50000}
              max={5000000}
              step={25000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full accent-[#0B5FFF]"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold mb-2">
              <span className="text-slate-700">Interest Rate (% p.a.)</span>
              <span className="text-[#0B5FFF]">{rate}%</span>
            </div>
            <input
              type="range"
              min={7}
              max={24}
              step={0.25}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-[#0B5FFF]"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold mb-2">
              <span className="text-slate-700">Tenure (Months)</span>
              <span className="text-[#0B5FFF]">{tenureMonths} Months ({(tenureMonths / 12).toFixed(1)} Yrs)</span>
            </div>
            <input
              type="range"
              min={6}
              max={84}
              step={6}
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              className="w-full accent-[#0B5FFF]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#F4F8FF] rounded-2xl p-6 border border-blue-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Monthly EMI</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">
            ₹{Math.round(emi).toLocaleString("en-IN")}
            <span className="text-sm font-normal text-slate-500">/mo</span>
          </p>

          <div className="w-full h-2.5 rounded-full bg-amber-200 overflow-hidden my-4">
            <div className="h-full bg-[#0B5FFF]" style={{ width: `${principalPct}%` }} />
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0B5FFF]" /> Principal Amount
              </span>
              <span className="font-bold text-slate-900">₹{amount.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Total Interest
              </span>
              <span className="font-bold text-slate-900">₹{totalInterest.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-blue-200/70 font-bold text-sm">
              <span className="text-slate-800">Total Payable</span>
              <span className="text-slate-900">₹{totalPayable.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <NavButton
            href="/cibil-score"
            className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs font-bold py-2.5 rounded-xl transition"
          >
            Check Eligibility via CIBIL <ArrowRight className="w-3.5 h-3.5" />
          </NavButton>
        </div>
      </div>
    </div>
  );
}
