import { getSiteSettings, getPartners } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ShieldCheck, Users, Award, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const settings = getSiteSettings();
  const partners = getPartners(true);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 space-y-12">
        <div className="bg-gradient-to-br from-[#F4F8FF] to-[#ECFDF5] rounded-3xl p-8 sm:p-12 border border-blue-100">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">
            About {settings.brand_name}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
            Making Credit, Loans &amp; Insurance Simple, Transparent &amp; Spam-Free
          </h1>
          <p className="text-slate-600 mt-4 max-w-3xl leading-relaxed">
            {settings.brand_name} empowers millions of Indians to understand their CIBIL credit health first and then unlock pre-approved Credit Cards, Personal &amp; Business Loans, and Term/Health Insurance from {partners.length}+ trusted banks and insurers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { icon: Users, title: settings.trust_users_count, desc: "Customers served across India" },
            { icon: Award, title: settings.trust_partners_count, desc: "Banking & Insurance partners" },
            { icon: ShieldCheck, title: "100% Soft Enquiry", desc: "Checking CIBIL never hurts your score" },
            { icon: Lock, title: "256-Bit SSL", desc: "Bank-grade encryption & zero data selling" },
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-6">
              <item.icon className="w-8 h-8 text-[#0B5FFF] mb-3" />
              <h3 className="text-xl font-extrabold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
