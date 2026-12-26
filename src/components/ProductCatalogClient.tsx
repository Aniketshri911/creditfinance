"use client";

import { useState, useMemo } from "react";
import { Check, Star, ShieldCheck, ArrowRight, Filter } from "lucide-react";
import type { ProductItem } from "@/lib/queries";
import { ApplyModal, type ApplyProductTarget } from "./ApplyModal";

export function ProductCatalogClient({
  products,
  initialCategory = "All",
  title,
  subtitle,
  typeLabel,
  categoryContent,
}: {
  products: ProductItem[];
  initialCategory?: string;
  title: string;
  subtitle: string;
  typeLabel: string;
  categoryContent?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minScoreFilter, setMinScoreFilter] = useState<number>(900);
  const [applyTarget, setApplyTarget] = useState<ApplyProductTarget | null>(null);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catMatch = selectedCategory === "All" || p.category === selectedCategory;
      const scoreMatch = p.min_cibil <= minScoreFilter;
      return catMatch && scoreMatch;
    });
  }, [products, selectedCategory, minScoreFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-gradient-to-r from-[#EEF5FF] to-[#ECFDF5] rounded-3xl p-6 sm:p-10 border border-blue-100 mb-8">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0B5FFF] bg-white px-3 py-1 rounded-full shadow-2xs mb-3">
          {typeLabel} Marketplace
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">{title}</h1>
        <p className="text-slate-600 mt-2 max-w-2xl text-sm sm:text-base">{subtitle}</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                selectedCategory === cat
                  ? "bg-[#0B5FFF] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
          <Filter className="w-3.5 h-3.5 text-[#0B5FFF]" />
          <span>Your CIBIL Score:</span>
          <select
            value={minScoreFilter}
            onChange={(e) => setMinScoreFilter(Number(e.target.value))}
            className="bg-transparent font-bold text-slate-900 focus:outline-none"
          >
            <option value={900}>Show All Offers</option>
            <option value={750}>750+ (Excellent)</option>
            <option value={700}>700+ (Good)</option>
            <option value={650}>650+ (Fair / Starter)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 hover:border-[#0B5FFF]/50 hover:shadow-lg transition p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {item.provider} • {item.category}
                </span>
                {item.badge && (
                  <span className="bg-emerald-50 text-[#00A86B] border border-emerald-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0">
                    {item.badge}
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-slate-900 leading-snug">{item.name}</h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>

              <div className="grid grid-cols-2 gap-3 my-4 bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 block">Rate / Fee</span>
                  <span className="font-bold text-slate-900">{item.rate_or_fee}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Max Benefit / Cover</span>
                  <span className="font-bold text-slate-900">{item.max_amount_or_cover}</span>
                </div>
              </div>

              <ul className="space-y-2 mb-5">
                {item.features.slice(0, 3).map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                    <Check className="w-4 h-4 text-[#00A86B] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="text-xs">
                <div className="flex items-center gap-1 font-bold text-slate-800">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {item.rating}
                </div>
                <span className="text-[11px] text-slate-400">Min CIBIL: {item.min_cibil}+</span>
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
                className="inline-flex items-center gap-1.5 bg-[#0B5FFF] hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                Apply Now <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="font-semibold text-slate-700">No offers match this filter.</p>
          <button
            onClick={() => {
              setSelectedCategory("All");
              setMinScoreFilter(900);
            }}
            className="mt-3 text-xs font-bold text-[#0B5FFF] hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}

      {categoryContent && (
        <div className="mt-12 bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mb-3">
            About {typeLabel}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
            {categoryContent}
          </p>
        </div>
      )}

      <ApplyModal product={applyTarget} onClose={() => setApplyTarget(null)} />
    </div>
  );
}
