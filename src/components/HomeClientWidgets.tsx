"use client";

import { useState } from "react";
import { Check, Star, ArrowRight, ChevronDown } from "lucide-react";
import type { ProductItem, FaqItem } from "@/lib/queries";
import { ApplyModal, type ApplyProductTarget } from "./ApplyModal";
import { NavButton } from "./NavButton";

export function FeaturedProductsSection({ products }: { products: ProductItem[] }) {
  const [activeTab, setActiveTab] = useState<
    "all" | "credit_card" | "loan" | "insurance" | "saving_account" | "investment" | "other"
  >("all");
  const [applyTarget, setApplyTarget] = useState<ApplyProductTarget | null>(null);

  const visible = products
    .filter((p) => activeTab === "all" || p.type === activeTab)
    .slice(0, 6);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0B5FFF]">
            Curated Top Offers
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Hand-Picked Cards, Loans &amp; Insurance
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All Featured" },
            { key: "credit_card", label: "Credit Cards" },
            { key: "loan", label: "Loans" },
            { key: "insurance", label: "Insurance" },
            { key: "saving_account", label: "Saving Account" },
            { key: "investment", label: "Investment" },
            { key: "other", label: "Others" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as typeof activeTab)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                activeTab === t.key
                  ? "bg-[#0B5FFF] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#0B5FFF]/50 hover:shadow-lg transition p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {item.provider}
                </span>
                {item.badge && (
                  <span className="bg-emerald-50 text-[#00A86B] border border-emerald-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>

              <div className="grid grid-cols-2 gap-3 my-4 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block">Rate / Fee</span>
                  <span className="font-bold text-slate-900">{item.rate_or_fee}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Cover / Limit</span>
                  <span className="font-bold text-slate-900">{item.max_amount_or_cover}</span>
                </div>
              </div>

              <ul className="space-y-2 mb-5">
                {item.features.slice(0, 3).map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                    <Check className="w-4 h-4 text-[#00A86B] shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {item.rating}
                <span className="text-slate-400 font-normal">• Min {item.min_cibil}</span>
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
                className="inline-flex items-center gap-1.5 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Apply Now <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <NavButton
          href={
            activeTab === "loan"
              ? "/loans"
              : activeTab === "insurance"
              ? "/insurance"
              : activeTab === "saving_account"
              ? "/saving-accounts"
              : activeTab === "investment"
              ? "/investments"
              : activeTab === "other"
              ? "/others"
              : "/credit-cards"
          }
          className="inline-flex items-center gap-2 text-sm font-bold text-[#0B5FFF] hover:underline"
        >
          View All {activeTab === "all" ? "Products & Offers" : activeTab.replace("_", " ")} <ArrowRight className="w-4 h-4" />
        </NavButton>
      </div>

      <ApplyModal product={applyTarget} onClose={() => setApplyTarget(null)} />
    </div>
  );
}

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id || null);

  return (
    <div className="space-y-3">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
          >
            <button
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
