"use client";

import { useState } from "react";
import { ArrowLeft, Send, CheckCircle2, Phone, Mail, MapPin, Loader2 } from "lucide-react";
import { NavButton } from "@/components/NavButton";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [doneRef, setDoneRef] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          product_type: "general",
          product_name: "Contact Us / Callback Request",
          notes,
        }),
      });
      const data = await res.json();
      if (res.ok) setDoneRef(data.lead.reference_id);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <NavButton href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-[#0B5FFF]">
            <ArrowLeft className="w-4 h-4" /> Back to Credit Finance
          </NavButton>
          <NavButton href="/cibil-score" className="text-xs font-bold text-[#0B5FFF] hover:underline">
            Check Free CIBIL Score
          </NavButton>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-6">
          <h1 className="font-serif text-3xl font-bold text-slate-900">Contact &amp; Support</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Have questions about your CIBIL report, loan eligibility, credit card application, or insurance policy? Our advisors are here to help.
          </p>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#0B5FFF] shrink-0" />
              <div>
                <p className="font-bold">Phone Support</p>
                <p className="text-slate-500">+91-8763145320</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#0B5FFF] shrink-0" />
              <div>
                <p className="font-bold">Email Support</p>
                <p className="text-slate-500">info@creditfinance.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0B5FFF] shrink-0" />
              <div>
                <p className="font-bold">Office Address</p>
                <p className="text-slate-500">Plot No. 5, Second Floor, Industrial Area, Tilak Nagar, New Delhi, 110018</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8">
          {doneRef ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-14 h-14 text-[#00A86B] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-slate-900">Request Submitted!</h2>
              <p className="text-sm text-slate-600 mt-1">Reference ID: <span className="font-mono font-bold text-[#0B5FFF]">{doneRef}</span></p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 mb-2">Request a Callback</h2>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name *"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-Digit Mobile *"
                  maxLength={10}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                />
              </div>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="How can we help you? (Credit Card, Loan, Insurance, or CIBIL query)"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Send Message
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
