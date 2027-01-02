import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CibilClientPage } from "@/components/CibilClientPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free CIBIL Score Check Online (Zero Impact)",
  description:
    "Check your free CIBIL score in 30 seconds using PAN with zero impact on your credit score. Unlock pre-approved Credit Cards, Personal Loans, and Insurance offers.",
  keywords: [
    "free CIBIL score",
    "check CIBIL score by PAN",
    "CIBIL score range 300 to 900",
    "soft enquiry CIBIL check",
  ],
  openGraph: {
    title: "Free CIBIL Score Check Online — Credit Finance",
    description:
      "Instant 30-second soft enquiry CIBIL score check with personalized Credit Card & Loan offers.",
  },
};

const CIBIL_FAQS = [
  {
    q: "What is a good CIBIL score in India?",
    a: "CIBIL scores range from 300 to 900. A score of 750 or above is considered excellent and helps you qualify for lifetime free credit cards and lower loan interest rates.",
  },
  {
    q: "Does checking my CIBIL score on Credit Finance reduce my score?",
    a: "No. Checking your CIBIL score on Credit Finance is a soft enquiry, which has zero negative impact on your credit score.",
  },
  {
    q: "What is the minimum CIBIL score required for a personal loan or credit card?",
    a: "Most Indian banks prefer a CIBIL score of 700+ for unsecured personal loans and reward credit cards. Users below 700 can still qualify for secured FD-backed credit cards.",
  },
  {
    q: "What details are needed to check my CIBIL score?",
    a: "You only need your Full Name, Mobile Number, Email ID, and 10-character PAN number to check your CIBIL score and view matched financial offers.",
  },
];

export default function CibilScorePage() {
  const settings = getSiteSettings();
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: CIBIL_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar settings={settings} />
      <main className="flex-1">
        <CibilClientPage />

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-100">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              CIBIL Score Guide &amp; Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              A CIBIL score is a 3-digit creditworthiness summary (300–900) used by banks and NBFCs in India to evaluate credit card and loan eligibility.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 mb-8 text-xs">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="font-extrabold text-emerald-800 text-sm">750 – 900 (Excellent)</div>
              <p className="text-slate-600 mt-1">Highest approval odds, lifetime free cards &amp; lowest loan interest rates.</p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="font-extrabold text-blue-800 text-sm">700 – 749 (Good)</div>
              <p className="text-slate-600 mt-1">Eligible for most standard personal loans, home loans &amp; rewards cards.</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="font-extrabold text-amber-800 text-sm">300 – 699 (Building)</div>
              <p className="text-slate-600 mt-1">Eligible for FD-backed credit builder cards and secured loan options.</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {CIBIL_FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
                <h3 className="font-bold text-slate-900 text-sm">{item.q}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
