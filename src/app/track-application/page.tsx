"use client";

import { useState } from "react";
import { Search, Loader2, CheckCircle2, Clock, ArrowLeft } from "lucide-react";
import { NavButton } from "@/components/NavButton";

interface TrackedApp {
  reference_id: string;
  full_name: string;
  product_type: string;
  product_name: string;
  cibil_score: number | null;
  status: string;
  created_at: string;
}

export default function TrackApplicationPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<TrackedApp[] | null>(null);
  const [error, setError] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/leads?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to search.");
      } else {
        setResults(data.applications || []);
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <NavButton href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-[#0B5FFF]">
            <ArrowLeft className="w-4 h-4" /> Back to Credit Finance
          </NavButton>
          <NavButton href="/cibil-score" className="text-xs font-bold text-[#0B5FFF] hover:underline">
            Check Free CIBIL Score
          </NavButton>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-10">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Track Your Application
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your Application Reference ID (e.g. <span className="font-mono font-semibold">CF-LD-5001</span>) or 10-digit mobile number.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex gap-3">
            <input
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="CF-LD-5001 or 9811223344"
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Track
            </button>
          </form>

          {error && <p className="text-xs text-red-600 mt-3 font-medium">{error}</p>}

          {results !== null && (
            <div className="mt-8 space-y-4">
              {results.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 text-sm text-slate-500">
                  No applications found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                results.map((app) => (
                  <div
                    key={app.reference_id}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-xs font-mono font-bold text-[#0B5FFF]">{app.reference_id}</span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{app.product_name}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Applicant: {app.full_name} {app.cibil_score ? `• CIBIL: ${app.cibil_score}` : ""}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 self-start sm:self-center">
                      {app.status === "Approved" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {app.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
