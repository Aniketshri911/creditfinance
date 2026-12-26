"use client";

import { useState } from "react";
import { Send, CheckCircle2, Phone, Mail, MapPin, Loader2 } from "lucide-react";
import type { SiteSettings } from "@/lib/queries";

export function ContactClientPage({ settings }: { settings: SiteSettings }) {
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
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-gradient-to-r from-[#EEF5FF] to-[#ECFDF5] rounded-3xl p-6 sm:p-10 border border-blue-100">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0B5FFF] bg-white px-3 py-1 rounded-full mb-3">
          Customer Support
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
          Contact &amp; Support
        </h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">
          Have questions about your CIBIL report, loan eligibility, credit card application, saving account, or insurance policy? Our certified advisors are here to help.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 text-sm text-slate-700">
          <h2 className="text-xl font-bold text-slate-900">Reach Us Directly</h2>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#0B5FFF] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Phone Support</p>
              <p className="text-slate-500">{settings.phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#0B5FFF] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Email Support</p>
              <p className="text-slate-500">{settings.email}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#0B5FFF] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Office Address</p>
              <p className="text-slate-500 leading-relaxed">{settings.address}</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8">
          {doneRef ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-14 h-14 text-[#00A86B] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-slate-900">Request Submitted!</h2>
              <p className="text-sm text-slate-600 mt-1">
                Thank you! Our team will contact you shortly.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              onPaste={(e) => e.preventDefault()}
              onCopy={(e) => e.preventDefault()}
              onCut={(e) => e.preventDefault()}
              className="space-y-4"
            >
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
                placeholder="How can we help you? (Credit Card, Loan, Saving Account, Investment, Insurance, or CIBIL query)"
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
      </div>
    </div>
  );
}
