import {
  Gauge,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Star,
  Lock,
  Users,
  Building2,
  Award,
} from "lucide-react";
import {
  getSiteSettings,
  getServices,
  getProducts,
  getPartners,
  getTestimonials,
  getFaqs,
} from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DynamicIcon } from "@/components/DynamicIcon";
import { EmiCalculator } from "@/components/EmiCalculator";
import { FeaturedProductsSection, FaqAccordion } from "@/components/HomeClientWidgets";
import { NavButton } from "@/components/NavButton";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const settings = getSiteSettings();
  const services = getServices(true);
  const featuredProducts = getProducts({ featuredOnly: true, activeOnly: true });
  const partners = getPartners(true);
  const testimonials = getTestimonials(true);
  const faqs = getFaqs(true);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />

      <main className="flex-1">
        <section className="bg-gradient-to-br from-[#F4F8FF] via-white to-[#ECFDF5] border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-[#00A86B] text-xs font-extrabold px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                {settings.hero_badge}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 leading-[1.15]">
                {settings.hero_title}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <NavButton
                  href="/cibil-score"
                  className="inline-flex items-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-blue-600/20 transition text-sm"
                >
                  <Gauge className="w-4 h-4" />
                  {settings.hero_cta_text}
                  <ArrowRight className="w-4 h-4" />
                </NavButton>

                <NavButton
                  href="/credit-cards"
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold px-5 py-3 rounded-2xl transition text-sm"
                >
                  {settings.secondary_cta_text}
                </NavButton>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 max-w-md">
                <div className="bg-white/80 rounded-xl p-2 sm:p-2.5 border border-slate-100">
                  <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
                    <Users className="w-3.5 h-3.5 text-[#0B5FFF] shrink-0" /> Happy Users
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{settings.trust_users_count}</p>
                </div>
                <div className="bg-white/80 rounded-xl p-2 sm:p-2.5 border border-slate-100">
                  <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
                    <Building2 className="w-3.5 h-3.5 text-[#00A86B] shrink-0" /> Partners
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{settings.trust_partners_count}</p>
                </div>
                <div className="bg-white/80 rounded-xl p-2 sm:p-2.5 border border-slate-100">
                  <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" /> Rating
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">{settings.trust_rating}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-gradient-to-br from-[#0B5FFF] via-[#1D4ED8] to-[#0F2341] text-white rounded-3xl p-5 shadow-xl relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10" />
                <div className="relative z-10 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                      INSTANT 30-SEC CHECK
                    </span>
                    <span className="text-xs text-blue-100 font-medium">Soft Enquiry Only</span>
                  </div>

                  <div>
                    <h2 className="text-xl font-extrabold leading-snug">
                      Know Your CIBIL Score &amp; Pre-Approved Offers
                    </h2>
                    <p className="text-xs text-blue-100 mt-1">
                      Unlock personalized Credit Cards, Loans, Saving Accounts &amp; Insurance matched to your exact score.
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 border border-white/15 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>750+ Score → Lifetime Free Cards &amp; 10.25%* Loans</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>700–749 Score → High-Approval Cards &amp; Term Plans</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span>&lt;700 Score → Guaranteed FD-Backed Score Builder</span>
                    </div>
                  </div>

                  <NavButton
                    href="/cibil-score"
                    className="w-full inline-flex items-center justify-center gap-2 bg-white text-[#0B5FFF] hover:bg-blue-50 font-extrabold py-2.5 rounded-xl transition text-xs sm:text-sm"
                  >
                    Get My Free CIBIL Report <ArrowRight className="w-4 h-4" />
                  </NavButton>

                  <div className="pt-1.5 border-t border-white/15 flex items-center justify-between text-xs text-blue-100">
                    <span>{settings.promo_banner_title}</span>
                    <NavButton href="/loans" className="underline font-semibold text-white">
                      View Loans
                    </NavButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-4 space-y-6">
          <div className="bg-gradient-to-br from-[#F4F8FF] to-[#ECFDF5] rounded-3xl p-7 sm:p-9 border border-blue-100">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">
              About {settings.brand_name}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
              Making Credit, Loans, Savings &amp; Insurance Simple, Transparent &amp; Spam-Free
            </h2>
            <p className="text-slate-600 mt-3 max-w-3xl text-sm sm:text-base leading-relaxed">
              {settings.brand_name} empowers millions of Indians to understand their CIBIL credit health first and then unlock pre-approved Credit Cards, Personal &amp; Business Loans, Digital Saving Accounts, Mutual Funds &amp; Demat Accounts, and Term/Health Insurance from {partners.length}+ trusted banks and insurers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Users, title: settings.trust_users_count, desc: "Customers served across India" },
              { icon: Award, title: settings.trust_partners_count, desc: "Banking & Insurance partners" },
              { icon: ShieldCheck, title: "100% Soft Enquiry", desc: "Checking CIBIL never hurts your score" },
              { icon: Lock, title: "256-Bit SSL", desc: "Bank-grade encryption & zero data selling" },
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5">
                <item.icon className="w-7 h-7 text-[#0B5FFF] mb-2.5" />
                <h3 className="text-lg font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#00A86B]">
                One-Stop Marketplace
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Explore All Financial Products
              </h2>
            </div>
            <NavButton href="/cibil-score" className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#0B5FFF] hover:underline">
              Check Eligibility First <ArrowRight className="w-3.5 h-3.5" />
            </NavButton>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {services.map((srv) => (
              <NavButton
                key={srv.id}
                href={srv.href}
                className="group relative bg-white hover:bg-[#F4F8FF] border border-slate-200 hover:border-[#0B5FFF]/50 rounded-2xl p-4 flex flex-col items-center text-center transition shadow-2xs hover:shadow-md"
              >
                {srv.badge && (
                  <span className="absolute -top-2.5 right-3 bg-[#00A86B] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-xs">
                    {srv.badge}
                  </span>
                )}
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#0B5FFF] group-hover:bg-[#0B5FFF] group-hover:text-white flex items-center justify-center transition mb-2.5">
                  <DynamicIcon name={srv.icon} className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{srv.title}</h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{srv.description}</p>
              </NavButton>
            ))}
          </div>
        </section>

        <section className="bg-[#EEF5FF] py-14 border-y border-blue-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">
                Smart Credit Matching
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                From CIBIL Check to Approval in 3 Simple Steps
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Check Free CIBIL Score",
                  desc: "Enter your basic details in 30 seconds. Soft enquiry ensures zero impact on your credit score.",
                },
                {
                  step: "02",
                  title: "See Pre-Approved Offers",
                  desc: "Our engine matches your score with Credit Cards, Personal Loans & Insurance with highest approval odds.",
                },
                {
                  step: "03",
                  title: "Apply & Track Digitally",
                  desc: "Submit your application in one click, get a tracking ID, and enjoy fast digital disbursal.",
                },
              ].map((item) => (
                <div key={item.step} className="bg-white rounded-2xl p-6 border border-blue-100 shadow-xs">
                  <span className="inline-block text-xs font-extrabold text-[#0B5FFF] bg-blue-50 px-3 py-1 rounded-full mb-3">
                    STEP {item.step}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <FeaturedProductsSection products={featuredProducts} />
        </section>

        <section className="bg-slate-50 py-14 border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <EmiCalculator compact />
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="bg-gradient-to-r from-[#0F2341] to-[#1E3A8A] rounded-3xl p-8 sm:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold text-emerald-300">
                <Lock className="w-3.5 h-3.5" /> Your Privacy, Our Priority
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                100% Bank-Grade Security &amp; Zero Unwanted Spam Calls
              </h2>
              <p className="text-sm text-blue-100 max-w-2xl leading-relaxed">
                We use 256-bit SSL encryption and never sell your phone number to third-party telemarketers. Only certified advisors assist you with products you explicitly apply for.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <NavButton
                href="/cibil-score"
                className="inline-flex items-center gap-2 bg-[#00A86B] hover:bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-2xl transition text-sm"
              >
                <ShieldCheck className="w-5 h-5" />
                Check Score Safely
              </NavButton>
            </div>
          </div>
        </section>

        <section className="bg-[#F4F8FF] py-14 border-y border-blue-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">
                Trusted Network
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Our Banking &amp; Insurance Partners
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {partners.map((pt) => (
                <div
                  key={pt.id}
                  className="bg-white rounded-xl border border-slate-200 px-4 py-5 flex flex-col items-center justify-center text-center shadow-2xs"
                >
                  <span
                    className="text-sm font-extrabold tracking-tight"
                    style={{ color: pt.accent_color }}
                  >
                    {pt.logo_text}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1">{pt.category}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-[#00A86B]">
              Customer Stories
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-0.5 mb-3">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100">
                  <p className="text-sm font-bold text-slate-900">{t.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {t.city} • {t.product_used}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-slate-50 py-14 border-t border-slate-200/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-8">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordion faqs={faqs} />
          </div>
        </section>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
