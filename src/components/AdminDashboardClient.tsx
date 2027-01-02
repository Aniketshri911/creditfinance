"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Layers,
  Settings,
  MessageSquareQuote,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  Download,
  Loader2,
  CheckCircle2,
  Edit3,
  X,
  Gauge,
  Link2,
  Copy,
  Menu,
  Bell,
  KeyRound,
  Send,
  Search,
} from "lucide-react";
import type {
  CibilCheckRecord,
  FaqItem,
  LeadRecord,
  PartnerItem,
  ProductItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from "@/lib/queries";

type TabKey = "overview" | "leads" | "cibil" | "utm" | "push" | "cibil_api" | "products" | "services" | "settings" | "content";

const PRODUCT_CATEGORIES: Record<ProductItem["type"], string[]> = {
  credit_card: ["Cashback", "Lifetime Free", "UPI RuPay", "Utility & Bills", "FD Backed", "Travel", "Rewards"],
  loan: ["Personal Loan", "Business Loan", "Home Loan", "Loan Against Property", "Education Loan", "Auto Loan"],
  insurance: ["Health Insurance", "Life Insurance", "Term Life", "Motor Insurance", "Travel Insurance", "Home Insurance"],
  saving_account: ["High Interest", "Zero Balance", "Current Account"],
  investment: ["Mutual Funds", "Demat Account", "Fixed Deposit"],
  other: ["Others", "Credit Builder", "Financial Utility", "Tax & Advisory"],
};

const PRODUCT_FIELD_CONFIG: Record<
  ProductItem["type"],
  {
    nameLabel: string;
    providerLabel: string;
    rateLabel: string;
    rateReq: boolean;
    coverLabel: string;
    coverReq: boolean;
    tenureLabel: string;
    tenureReq: boolean;
    cibilReq: boolean;
  }
> = {
  credit_card: {
    nameLabel: "Card Name *",
    providerLabel: "Bank *",
    rateLabel: "Annual / Joining Fee *",
    rateReq: true,
    coverLabel: "Reward / Cashback Limit",
    coverReq: false,
    tenureLabel: "Card Type",
    tenureReq: false,
    cibilReq: true,
  },
  loan: {
    nameLabel: "Loan Name *",
    providerLabel: "Bank / NBFC *",
    rateLabel: "Interest Rate (% p.a.) *",
    rateReq: true,
    coverLabel: "Max Loan Amount *",
    coverReq: true,
    tenureLabel: "Tenure *",
    tenureReq: true,
    cibilReq: true,
  },
  insurance: {
    nameLabel: "Plan Name *",
    providerLabel: "Insurer *",
    rateLabel: "Starting Premium *",
    rateReq: true,
    coverLabel: "Cover Amount *",
    coverReq: true,
    tenureLabel: "Policy Term / Type",
    tenureReq: false,
    cibilReq: false,
  },
  saving_account: {
    nameLabel: "Account Name *",
    providerLabel: "Bank *",
    rateLabel: "Interest / Balance Rule *",
    rateReq: true,
    coverLabel: "Key Perk / Debit Card",
    coverReq: false,
    tenureLabel: "Account Opening Mode",
    tenureReq: false,
    cibilReq: false,
  },
  investment: {
    nameLabel: "Plan / Account Name *",
    providerLabel: "Platform / AMC *",
    rateLabel: "Brokerage / Min SIP / Return *",
    rateReq: true,
    coverLabel: "Investment Range",
    coverReq: false,
    tenureLabel: "Plan / Lock-in Type",
    tenureReq: false,
    cibilReq: false,
  },
  other: {
    nameLabel: "Offer Name *",
    providerLabel: "Partner / Brand *",
    rateLabel: "Fee / Offer Detail *",
    rateReq: true,
    coverLabel: "Benefit / Limit",
    coverReq: false,
    tenureLabel: "Plan / Validity",
    tenureReq: false,
    cibilReq: false,
  },
};

export function AdminDashboardClient({
  adminName,
}: {
  adminEmail: string;
  adminName: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const [stats, setStats] = useState({
    totalCibil: 0,
    totalLeads: 0,
    totalProducts: 0,
    totalServices: 0,
    totalPushSubscribers: 0,
    avgScore: 0,
    utmPerformance: [] as {
      utm_source: string;
      best_product_type: string;
      best_count: number;
      total_leads: number;
    }[],
  });
  const [recentCibil, setRecentCibil] = useState<CibilCheckRecord[]>([]);
  const [recentLeads, setRecentLeads] = useState<LeadRecord[]>([]);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [cibilChecks, setCibilChecks] = useState<CibilCheckRecord[]>([]);
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");
  const [customFrom, setCustomFrom] = useState<string>("");
  const [customTo, setCustomTo] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [pushTitle, setPushTitle] = useState<string>("");
  const [pushBody, setPushBody] = useState<string>("");
  const [pushUrl, setPushUrl] = useState<string>("/cibil-score");
  const [pushSending, setPushSending] = useState<boolean>(false);
  const [pushSubsCount, setPushSubsCount] = useState<number>(0);
  const [pushCampaigns, setPushCampaigns] = useState<
    { id: number; title: string; body: string; url: string; sent_count: number; failed_count: number; created_at: string }[]
  >([]);

  const [cibilConfig, setCibilConfig] = useState({
    cibil_api_enabled: "0",
    cibil_api_url: "",
    cibil_api_key: "",
    cibil_api_secret: "",
    cibil_api_auth_header: "Authorization",
    cibil_api_score_path: "score",
  });
  const [savingCibilConfig, setSavingCibilConfig] = useState(false);

  const [utmPage, setUtmPage] = useState<string>("/cibil-score");
  const [utmSourceVal, setUtmSourceVal] = useState<string>("meta");
  const [utmMediumVal, setUtmMediumVal] = useState<string>("paid_social");
  const [utmCampaignVal, setUtmCampaignVal] = useState<string>("cibil_campaign");
  const [utmContentVal, setUtmContentVal] = useState<string>("");
  const [utmSourceParamVal, setUtmSourceParamVal] = useState<string>("CF55_{source}");

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [productFilter, setProductFilter] = useState<string>("all");
  const [editingProduct, setEditingProduct] = useState<Partial<ProductItem> & { featuresText?: string } | null>(null);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [newDeletePwd, setNewDeletePwd] = useState("");
  const [deletePwdMsg, setDeletePwdMsg] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ url: string; label: string } | null>(null);
  const [deletePwd, setDeletePwd] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [newPartner, setNewPartner] = useState({ name: "", category: "Bank", logo_text: "", accent_color: "#0B5FFF" });
  const [newFaq, setNewFaq] = useState({ category: "CIBIL Score", question: "", answer: "" });
  const [newTestimonial, setNewTestimonial] = useState({ name: "", city: "", product_used: "", quote: "" });

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  const loadAll = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const [ovRes, ldRes, prRes, svRes, stRes, ctRes, psRes, ccRes] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/leads"),
        fetch("/api/admin/products"),
        fetch("/api/admin/services"),
        fetch("/api/admin/settings"),
        fetch("/api/admin/content"),
        fetch("/api/admin/push"),
        fetch("/api/admin/cibil-config"),
      ]);

      if (ovRes.ok) {
        const d = await ovRes.json();
        setStats(d.stats);
        setRecentCibil(d.recentCibil);
        setRecentLeads(d.recentLeads);
      }
      if (ldRes.ok) {
        const d = await ldRes.json();
        setLeads(d.leads);
        setCibilChecks(d.cibilChecks);
      }
      if (prRes.ok) {
        const d = await prRes.json();
        setProducts(d.products);
      }
      if (svRes.ok) {
        const d = await svRes.json();
        setServices(d.services);
      }
      if (stRes.ok) {
        const d = await stRes.json();
        setSettings(d.settings);
      }
      if (ctRes.ok) {
        const d = await ctRes.json();
        setPartners(d.partners);
        setTestimonials(d.testimonials);
        setFaqs(d.faqs);
      }
      if (psRes.ok) {
        const d = await psRes.json();
        setPushSubsCount(d.subscribersCount || 0);
        setPushCampaigns(d.campaigns || []);
      }
      if (ccRes.ok) {
        const d = await ccRes.json();
        if (d.config) setCibilConfig(d.config);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadAll(false);
    })();
    return () => {
      active = false;
    };
  }, [loadAll]);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function updateLeadStatus(id: number, status: string, notes: string) {
    await fetch("/api/admin/leads", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, notes }),
    });
    notify("Lead status updated");
    loadAll();
  }

  function deleteLead(id: number) {
    setDeletePwd("");
    setDeleteError("");
    setPendingDelete({ url: `/api/admin/leads?id=${id}`, label: "this lead" });
  }

  async function confirmDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!pendingDelete) return;
    setDeleteError("");
    const res = await fetch(pendingDelete.url, {
      method: "DELETE",
      headers: { "x-delete-password": deletePwd },
    });
    const data = await res.json();
    if (!res.ok) {
      setDeleteError(data.error || "Invalid delete password.");
      return;
    }
    setPendingDelete(null);
    setDeletePwd("");
    notify("Deleted successfully");
    loadAll();
  }

  function matchesSource(src?: string) {
    if (sourceFilter === "all") return true;
    const s = (src || "Organic").toLowerCase();
    if (sourceFilter === "organic") return s === "organic" || s === "";
    if (sourceFilter === "meta") return s.includes("meta") || s.includes("facebook") || s.includes("fb") || s.includes("ig");
    if (sourceFilter === "google") return s.includes("google") || s.includes("gads");
    if (sourceFilter === "affiliate") return s.includes("affiliate") || s.includes("times") || s.includes("pfx");
    return s === sourceFilter;
  }

  function matchesDateRange(iso: string) {
    if (dateRange === "all") return true;
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return true;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);

    if (dateRange === "today") return dt >= startOfToday;
    if (dateRange === "yesterday") return dt >= startOfYesterday && dt < startOfToday;
    if (dateRange === "this_week") {
      const day = now.getDay();
      const diff = day === 0 ? 6 : day - 1;
      const startOfWeek = new Date(startOfToday);
      startOfWeek.setDate(startOfToday.getDate() - diff);
      return dt >= startOfWeek;
    }
    if (dateRange === "this_month") {
      return dt >= new Date(now.getFullYear(), now.getMonth(), 1);
    }
    if (dateRange === "last_month") {
      const startLast = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const startThis = new Date(now.getFullYear(), now.getMonth(), 1);
      return dt >= startLast && dt < startThis;
    }
    if (dateRange === "custom") {
      if (customFrom) {
        const from = new Date(`${customFrom}T00:00:00`);
        if (dt < from) return false;
      }
      if (customTo) {
        const to = new Date(`${customTo}T23:59:59.999`);
        if (dt > to) return false;
      }
      return true;
    }
    return true;
  }

  function matchesReportFilters(
    createdAt: string,
    utmSource?: string,
    searchableFields?: (string | number | null | undefined)[]
  ) {
    if (!matchesSource(utmSource) || !matchesDateRange(createdAt)) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (searchableFields || []).some((val) => String(val ?? "").toLowerCase().includes(q));
  }

  function exportLeadsCsv() {
    const headers = [
      "Sr No.", "Passed ID", "Name", "Mobile", "Email", "PAN", "City", "Product Type", "Product",
      "CIBIL", "Income", "Loan Amount", "Source", "Medium", "Campaign", "Content",
      "Aff ID", "Sub Aff ID", "TID", "IP Address", "Status", "Date & Time",
    ];
    const rows = leads
      .filter((l) =>
        matchesReportFilters(l.created_at, l.utm_source, [
          l.sub_id,
          l.reference_id,
          l.full_name,
          l.mobile,
          l.pan,
          l.product_name,
        ])
      )
      .map((l, idx) => [
        idx + 1,
        l.sub_id || l.reference_id,
      l.full_name,
      l.mobile,
      l.email,
      l.pan || "",
      l.city || "",
      l.product_type,
      l.product_name,
      l.cibil_score ?? "",
      l.monthly_income,
      l.loan_amount,
      l.utm_source || "Organic",
      l.utm_medium || "",
      l.utm_campaign || "",
      l.utm_content || "",
      l.aff_id || "",
      l.sub_aff_id || "",
      l.tid || "",
      l.ip_address || "",
      l.status,
      new Date(l.created_at).toLocaleString("en-IN"),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `credit-finance-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  function exportCibilCsv() {
    const headers = [
      "Sr No.", "Passed ID", "Name", "Mobile", "Email", "PAN", "DOB", "Employment", "Monthly Income",
      "Score", "Band", "Utilization %", "Payment History %", "Credit Age (Yrs)", "Active Accounts",
      "Source", "Medium", "Campaign", "Content", "Aff ID", "Sub Aff ID", "TID", "IP Address", "Date & Time",
    ];
    const rows = cibilChecks
      .filter((c) =>
        matchesReportFilters(c.created_at, c.utm_source, [
          c.reference_id,
          c.full_name,
          c.mobile,
          c.pan,
          c.sub_aff_id,
        ])
      )
      .map((c, idx) => [
        idx + 1,
        c.reference_id,
      c.full_name,
      c.mobile,
      c.email,
      c.pan,
      c.dob,
      c.employment_type,
      c.monthly_income,
      c.score,
      c.score_band,
      c.utilization_pct,
      c.payment_history_pct,
      c.credit_age_years,
      c.active_accounts,
      c.utm_source || "Organic",
      c.utm_medium || "",
      c.utm_campaign || "",
      c.utm_content || "",
      c.aff_id || "",
      c.sub_aff_id || "",
      c.tid || "",
      c.ip_address || "",
      new Date(c.created_at).toLocaleString("en-IN"),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `credit-finance-cibil-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    const method = editingProduct.id ? "PUT" : "POST";
    await fetch("/api/admin/products", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editingProduct,
        features: editingProduct.featuresText ?? editingProduct.features ?? [],
      }),
    });
    setEditingProduct(null);
    notify("Product saved & published to live site");
    loadAll();
  }

  function deleteProduct(id: number) {
    setDeletePwd("");
    setDeleteError("");
    setPendingDelete({ url: `/api/admin/products?id=${id}`, label: "this product" });
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!editingService) return;
    const method = editingService.id ? "PUT" : "POST";
    await fetch("/api/admin/services", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingService),
    });
    setEditingService(null);
    notify("Service updated on homepage");
    loadAll();
  }

  function deleteService(id: number) {
    setDeletePwd("");
    setDeleteError("");
    setPendingDelete({ url: `/api/admin/services?id=${id}`, label: "this service" });
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      notify("Site settings saved & live!");
    } finally {
      setSavingSettings(false);
    }
  }

  async function addContent(entity: "partner" | "faq" | "testimonial", payload: Record<string, unknown>) {
    await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, ...payload }),
    });
    notify(`${entity} added`);
    loadAll();
  }

  function deleteContent(entity: "partner" | "faq" | "testimonial", id: number) {
    setDeletePwd("");
    setDeleteError("");
    setPendingDelete({ url: `/api/admin/content?entity=${entity}&id=${id}`, label: `this ${entity}` });
  }

  async function updateDeletePassword(e: React.FormEvent) {
    e.preventDefault();
    setDeletePwdMsg("");
    const res = await fetch("/api/admin/delete-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_password: newDeletePwd }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDeletePwdMsg(data.error || "Invalid password format.");
      return;
    }
    setNewDeletePwd("");
    notify("Delete protection password updated");
    setDeletePwdMsg("Delete password updated successfully.");
  }

  async function sendPushNotification(e: React.FormEvent) {
    e.preventDefault();
    if (!pushTitle.trim() || !pushBody.trim()) return;
    setPushSending(true);
    try {
      const res = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: pushTitle.trim(),
          body: pushBody.trim(),
          url: pushUrl.trim() || "/",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to send push notification");
        return;
      }
      notify(`Push sent to ${data.sentCount ?? 0} subscriber(s)!`);
      setPushTitle("");
      setPushBody("");
      loadAll();
    } finally {
      setPushSending(false);
    }
  }

  async function saveCibilConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingCibilConfig(true);
    try {
      const res = await fetch("/api/admin/cibil-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cibilConfig),
      });
      if (res.ok) {
        notify("Live CIBIL API configuration saved!");
      } else {
        notify("Failed to save CIBIL API configuration");
      }
    } finally {
      setSavingCibilConfig(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#0B1A33] text-slate-300 flex flex-col shrink-0">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <img
            src="/cf-logo.png"
            alt="Credit Finance"
            className="h-9 sm:h-10 w-auto object-contain"
          />
          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="md:hidden p-2 rounded-lg border border-slate-700 text-slate-200"
            aria-label="Toggle Admin Menu"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <nav className={`${mobileNavOpen ? "block" : "hidden"} md:block flex-1 p-3 space-y-1 text-sm`}>
          {[
            { key: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
            { key: "leads", label: "Product Leads", icon: Users },
            { key: "cibil", label: "CIBIL Leads", icon: Gauge },
            { key: "utm", label: "UTM Link Builder", icon: Link2 },
            { key: "push", label: "Push Notifications", icon: Bell },
            { key: "cibil_api", label: "CIBIL API", icon: KeyRound },
            { key: "products", label: "Cards, Loans & Insurance", icon: CreditCard },
            { key: "services", label: "Homepage Services", icon: Layers },
            { key: "settings", label: "Site & Hero CMS", icon: Settings },
            { key: "content", label: "Partners, Reviews & FAQs", icon: MessageSquareQuote },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => {
                setTab(item.key as TabKey);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold transition cursor-pointer ${
                tab === item.key
                  ? "bg-[#0B5FFF] text-white"
                  : "hover:bg-slate-800/80 text-slate-300"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className={`${mobileNavOpen ? "block" : "hidden"} md:block p-3 border-t border-slate-800 space-y-1`}>
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-300 hover:bg-slate-800 transition"
          >
            <ExternalLink className="w-4 h-4" /> View Live Website
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-300 hover:bg-slate-800 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out ({adminName})
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#00A86B] text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-500 gap-2 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#0B5FFF]" /> Loading CMS data...
          </div>
        ) : (
          <>
            {tab === "overview" && (
              <div className="space-y-6">
                <h1 className="text-2xl font-extrabold text-slate-900">Admin Dashboard</h1>

                <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                  {[
                    { label: "Total CIBIL Checks", val: stats.totalCibil, color: "text-[#0B5FFF]" },
                    { label: "Avg CIBIL Score", val: stats.avgScore || "—", color: "text-[#00A86B]" },
                    { label: "Total Product Leads", val: stats.totalLeads, color: "text-purple-600" },
                    { label: "Active Products", val: stats.totalProducts, color: "text-slate-900" },
                    { label: "Homepage Services", val: stats.totalServices, color: "text-slate-900" },
                    { label: "Push Subscribers", val: stats.totalPushSubscribers || 0, color: "text-emerald-600" },
                  ].map((k, idx) => (
                    <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                      <p className={`text-2xl font-extrabold mt-1 ${k.color}`}>{k.val}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-bold text-slate-900 text-sm">Recent CIBIL Score Checks</h2>
                      <button onClick={() => setTab("cibil")} className="text-xs font-bold text-[#0B5FFF] cursor-pointer">
                        View All
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {recentCibil.slice(0, 5).map((c) => (
                        <div key={c.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                          <div>
                            <p className="font-bold text-slate-900">{c.full_name}</p>
                            <p className="text-slate-400">{c.mobile} • {c.pan}</p>
                          </div>
                          <span className="font-extrabold text-[#00A86B] bg-emerald-50 px-2.5 py-1 rounded-full">
                            {c.score} ({c.score_band})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-bold text-slate-900 text-sm">Recent Applications / Leads</h2>
                      <button onClick={() => setTab("leads")} className="text-xs font-bold text-[#0B5FFF] cursor-pointer">
                        Manage Leads
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {recentLeads.slice(0, 5).map((l) => (
                        <div key={l.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                          <div>
                            <p className="font-bold text-slate-900">{l.full_name} — {l.product_name}</p>
                            <p className="text-slate-400">{l.mobile}</p>
                          </div>
                          <span className="font-bold bg-blue-50 text-[#0B5FFF] px-2.5 py-1 rounded-full">
                            {l.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-bold text-slate-900 text-sm">Best Performing Product by UTM Source</h2>
                      <p className="text-xs text-slate-500">Shows which product category converts most leads per traffic channel</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs whitespace-nowrap">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="p-3">UTM Source / Channel</th>
                          <th className="p-3">Best Performing Category</th>
                          <th className="p-3">Top Category Leads</th>
                          <th className="p-3">Total Channel Leads</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(stats.utmPerformance || []).map((row) => (
                          <tr key={row.utm_source}>
                            <td className="p-3 font-bold text-emerald-700">{row.utm_source}</td>
                            <td className="p-3 font-bold uppercase text-[#0B5FFF]">
                              {row.best_product_type.replace(/_/g, " ")}
                            </td>
                            <td className="p-3 font-semibold text-slate-800">{row.best_count}</td>
                            <td className="p-3 font-extrabold text-slate-900">{row.total_leads}</td>
                          </tr>
                        ))}
                        {(!stats.utmPerformance || stats.utmPerformance.length === 0) && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-slate-400">
                              No UTM performance data yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tab === "leads" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Product Leads ({leads.length})</h1>
                    <p className="text-xs text-slate-500">All offer applications with full customer details &amp; tracking Sub ID</p>
                  </div>
                  <button
                    onClick={exportLeadsCsv}
                    className="inline-flex items-center gap-1.5 bg-[#00A86B] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { k: "all", l: "All Channels" },
                      { k: "meta", l: "Meta" },
                      { k: "google", l: "Google" },
                      { k: "affiliate", l: "Affiliate" },
                      { k: "organic", l: "Organic" },
                    ].map((ch) => (
                      <button
                        key={ch.k}
                        onClick={() => setSourceFilter(ch.k)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          sourceFilter === ch.k ? "bg-[#0B5FFF] text-white" : "bg-white text-slate-600 border border-slate-200"
                        }`}
                      >
                        {ch.l}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Passed ID, Name, Mobile, PAN..."
                        className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 w-64 font-medium text-slate-700"
                      />
                    </div>
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-700"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="yesterday">Yesterday</option>
                      <option value="this_week">This Week</option>
                      <option value="this_month">This Month</option>
                      <option value="last_month">Last Month</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    {dateRange === "custom" && (
                      <>
                        <input
                          type="date"
                          value={customFrom}
                          onChange={(e) => setCustomFrom(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-medium"
                        />
                        <span className="text-slate-400">to</span>
                        <input
                          type="date"
                          value={customTo}
                          onChange={(e) => setCustomTo(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-medium"
                        />
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="p-3.5">Sr No.</th>
                        <th className="p-3.5">Passed ID</th>
                        <th className="p-3.5">Name</th>
                        <th className="p-3.5">Mobile</th>
                        <th className="p-3.5">Email</th>
                        <th className="p-3.5">PAN</th>
                        <th className="p-3.5">City</th>
                        <th className="p-3.5">Product</th>
                        <th className="p-3.5">Type</th>
                        <th className="p-3.5">CIBIL</th>
                        <th className="p-3.5">Income</th>
                        <th className="p-3.5">Loan Amt</th>
                        <th className="p-3.5">UTM Source</th>
                        <th className="p-3.5">Medium</th>
                        <th className="p-3.5">Campaign</th>
                        <th className="p-3.5">Source</th>
                        <th className="p-3.5">IP Address</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Notes</th>
                        <th className="p-3.5">Date &amp; Time</th>
                        <th className="p-3.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {leads
                        .filter((l) =>
                          matchesReportFilters(l.created_at, l.utm_source, [
                            l.sub_id,
                            l.reference_id,
                            l.full_name,
                            l.mobile,
                            l.pan,
                            l.product_name,
                          ])
                        )
                        .map((l, idx) => (
                        <tr key={l.id}>
                          <td className="p-3.5 font-mono font-bold text-slate-700">{idx + 1}</td>
                          <td className="p-3.5 font-mono font-bold text-[#0B5FFF]">{l.sub_id || l.reference_id || "—"}</td>
                          <td className="p-3.5 font-bold text-slate-900">{l.full_name}</td>
                          <td className="p-3.5">{l.mobile}</td>
                          <td className="p-3.5 text-slate-600">{l.email || "—"}</td>
                          <td className="p-3.5 font-mono">{l.pan || "—"}</td>
                          <td className="p-3.5">{l.city || "—"}</td>
                          <td className="p-3.5 font-semibold text-slate-800">{l.product_name}</td>
                          <td className="p-3.5 uppercase text-slate-500">{l.product_type}</td>
                          <td className="p-3.5 font-bold">{l.cibil_score || "—"}</td>
                          <td className="p-3.5">₹{(l.monthly_income || 0).toLocaleString("en-IN")}</td>
                          <td className="p-3.5">{l.loan_amount ? `₹${l.loan_amount.toLocaleString("en-IN")}` : "—"}</td>
                          <td className="p-3.5 font-bold text-emerald-700">{l.utm_source || "Organic"}</td>
                          <td className="p-3.5 text-slate-600">{l.utm_medium || "—"}</td>
                          <td className="p-3.5 text-slate-600">{l.utm_campaign || "—"}</td>
                          <td className="p-3.5 font-mono text-slate-500">
                            {[l.aff_id, l.sub_aff_id, l.tid].filter(Boolean).join(" / ") || "—"}
                          </td>
                          <td className="p-3.5 font-mono text-slate-600">{l.ip_address || "—"}</td>
                          <td className="p-3.5">
                            <select
                              value={l.status}
                              onChange={(e) => updateLeadStatus(l.id, e.target.value, l.notes)}
                              className="border border-slate-200 rounded-lg px-2 py-1 font-semibold bg-white"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Docs Pending">Docs Pending</option>
                              <option value="Approved">Approved</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="p-3.5 text-slate-500 max-w-[180px] truncate">{l.notes || "—"}</td>
                          <td className="p-3.5 text-slate-400">{new Date(l.created_at).toLocaleString("en-IN")}</td>
                          <td className="p-3.5">
                            <button onClick={() => deleteLead(l.id)} className="text-red-500 hover:text-red-700 cursor-pointer">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "cibil" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">CIBIL Leads ({cibilChecks.length})</h1>
                    <p className="text-xs text-slate-500">All users who checked their CIBIL score with full credit profile details</p>
                  </div>
                  <button
                    onClick={exportCibilCsv}
                    className="inline-flex items-center gap-1.5 bg-[#00A86B] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { k: "all", l: "All Channels" },
                      { k: "meta", l: "Meta" },
                      { k: "google", l: "Google" },
                      { k: "affiliate", l: "Affiliate" },
                      { k: "organic", l: "Organic" },
                    ].map((ch) => (
                      <button
                        key={ch.k}
                        onClick={() => setSourceFilter(ch.k)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          sourceFilter === ch.k ? "bg-[#0B5FFF] text-white" : "bg-white text-slate-600 border border-slate-200"
                        }`}
                      >
                        {ch.l}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Passed ID, Name, Mobile, PAN..."
                        className="bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 w-64 font-medium text-slate-700"
                      />
                    </div>
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 font-semibold text-slate-700"
                    >
                      <option value="all">All Time</option>
                      <option value="today">Today</option>
                      <option value="yesterday">Yesterday</option>
                      <option value="this_week">This Week</option>
                      <option value="this_month">This Month</option>
                      <option value="last_month">Last Month</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    {dateRange === "custom" && (
                      <>
                        <input
                          type="date"
                          value={customFrom}
                          onChange={(e) => setCustomFrom(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-medium"
                        />
                        <span className="text-slate-400">to</span>
                        <input
                          type="date"
                          value={customTo}
                          onChange={(e) => setCustomTo(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-medium"
                        />
                      </>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="p-3.5">Sr No.</th>
                        <th className="p-3.5">Passed ID</th>
                        <th className="p-3.5">Name</th>
                        <th className="p-3.5">Mobile</th>
                        <th className="p-3.5">Email</th>
                        <th className="p-3.5">PAN</th>
                        <th className="p-3.5">DOB</th>
                        <th className="p-3.5">Employment</th>
                        <th className="p-3.5">Income</th>
                        <th className="p-3.5">Score</th>
                        <th className="p-3.5">Band</th>
                        <th className="p-3.5">UTM Source</th>
                        <th className="p-3.5">Medium / Campaign</th>
                        <th className="p-3.5">Source</th>
                        <th className="p-3.5">IP Address</th>
                        <th className="p-3.5">Date &amp; Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cibilChecks
                        .filter((c) =>
                          matchesReportFilters(c.created_at, c.utm_source, [
                            c.reference_id,
                            c.full_name,
                            c.mobile,
                            c.pan,
                            c.sub_aff_id,
                          ])
                        )
                        .map((c, idx) => (
                        <tr key={c.id}>
                          <td className="p-3.5 font-mono font-bold text-slate-700">{idx + 1}</td>
                          <td className="p-3.5 font-mono font-bold text-[#0B5FFF]">{c.reference_id || "—"}</td>
                          <td className="p-3.5 font-bold text-slate-900">{c.full_name}</td>
                          <td className="p-3.5">{c.mobile}</td>
                          <td className="p-3.5 text-slate-600">{c.email || "—"}</td>
                          <td className="p-3.5 font-mono">{c.pan}</td>
                          <td className="p-3.5">{c.dob || "—"}</td>
                          <td className="p-3.5">{c.employment_type}</td>
                          <td className="p-3.5">₹{c.monthly_income.toLocaleString("en-IN")}</td>
                          <td className="p-3.5 font-extrabold text-slate-900">{c.score}</td>
                          <td className="p-3.5">
                            <span className="bg-emerald-50 text-[#00A86B] font-bold px-2.5 py-0.5 rounded-full">
                              {c.score_band}
                            </span>
                          </td>
                          <td className="p-3.5 font-bold text-emerald-700">{c.utm_source || "Organic"}</td>
                          <td className="p-3.5 text-slate-600">{[c.utm_medium, c.utm_campaign].filter(Boolean).join(" / ") || "—"}</td>
                          <td className="p-3.5 font-mono text-slate-500">{[c.aff_id, c.sub_aff_id, c.tid].filter(Boolean).join(" / ") || "—"}</td>
                          <td className="p-3.5 font-mono text-slate-600">{c.ip_address || "—"}</td>
                          <td className="p-3.5 text-slate-400">{new Date(c.created_at).toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "utm" && (() => {
              const origin = typeof window !== "undefined" ? window.location.origin : "https://creditfinance.in";
              const qp: string[] = [];
              if (utmSourceVal.trim()) qp.push(`utm_source=${encodeURIComponent(utmSourceVal.trim())}`);
              if (utmMediumVal.trim()) qp.push(`utm_medium=${encodeURIComponent(utmMediumVal.trim())}`);
              if (utmCampaignVal.trim()) qp.push(`utm_campaign=${encodeURIComponent(utmCampaignVal.trim())}`);
              if (utmContentVal.trim()) qp.push(`utm_content=${encodeURIComponent(utmContentVal.trim())}`);
              if (utmSourceParamVal.trim()) qp.push(`source=${utmSourceParamVal.trim()}`);

              const builtUrl = `${origin}${utmPage}${qp.length ? `?${qp.join("&")}` : ""}`;

              return (
                <div className="space-y-6 max-w-4xl">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">UTM &amp; Campaign Link Builder</h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Generate CIBIL Score &amp; Campaign tracking links for Meta, Google, and Affiliate panels.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Landing Page</label>
                        <select
                          value={utmPage}
                          onChange={(e) => setUtmPage(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm bg-white"
                        >
                          <option value="/cibil-score">Free CIBIL Score (/cibil-score)</option>
                          <option value="/">Homepage (/)</option>
                          <option value="/credit-cards">Credit Cards (/credit-cards)</option>
                          <option value="/loans">Loans (/loans)</option>
                          <option value="/insurance">Insurance (/insurance)</option>
                          <option value="/saving-accounts">Bank Accounts (/saving-accounts)</option>
                          <option value="/investments">Investments (/investments)</option>
                        </select>
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">utm_source</label>
                        <input
                          value={utmSourceVal}
                          onChange={(e) => setUtmSourceVal(e.target.value)}
                          placeholder="e.g. meta, google, affiliate"
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">utm_medium</label>
                        <input
                          value={utmMediumVal}
                          onChange={(e) => setUtmMediumVal(e.target.value)}
                          placeholder="e.g. paid_social, cpc, timesinternet"
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">utm_campaign</label>
                        <input
                          value={utmCampaignVal}
                          onChange={(e) => setUtmCampaignVal(e.target.value)}
                          placeholder="e.g. cibil_jan_2026"
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">utm_content (Optional)</label>
                        <input
                          value={utmContentVal}
                          onChange={(e) => setUtmContentVal(e.target.value)}
                          placeholder="e.g. video_ad_1"
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">source</label>
                        <input
                          value={utmSourceParamVal}
                          onChange={(e) => setUtmSourceParamVal(e.target.value)}
                          placeholder="CF55_{source}"
                          className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-900 text-emerald-300 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                          Generated Campaign URL
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(builtUrl);
                            notify("UTM Link copied to clipboard!");
                          }}
                          className="inline-flex items-center gap-1.5 bg-[#0B5FFF] hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy Link
                        </button>
                      </div>
                      <p className="font-mono text-xs break-all select-all">{builtUrl}</p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {tab === "push" && (
              <div className="space-y-6 max-w-4xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Push Notifications</h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Send instant browser push notifications to subscribed users.
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs">
                    <span className="text-slate-500 font-semibold">Active Subscribers: </span>
                    <span className="text-base font-extrabold text-[#0B5FFF]">{pushSubsCount}</span>
                  </div>
                </div>

                <form onSubmit={sendPushNotification} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Notification Title *</label>
                      <input
                        required
                        value={pushTitle}
                        onChange={(e) => setPushTitle(e.target.value)}
                        placeholder="e.g. Pre-Approved HDFC Card Offer!"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Target URL (on click)</label>
                      <input
                        value={pushUrl}
                        onChange={(e) => setPushUrl(e.target.value)}
                        placeholder="/credit-cards or https://..."
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Notification Message *</label>
                    <textarea
                      required
                      rows={3}
                      value={pushBody}
                      onChange={(e) => setPushBody(e.target.value)}
                      placeholder="Write a concise alert for your subscribers..."
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={pushSending}
                    className="inline-flex items-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {pushSending ? "Sending..." : "Send Push Notification"}
                  </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
                  <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm text-slate-800">
                    Sent Notification History ({pushCampaigns.length})
                  </div>
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="p-3.5">Sr No.</th>
                        <th className="p-3.5">Title</th>
                        <th className="p-3.5">Message</th>
                        <th className="p-3.5">Target URL</th>
                        <th className="p-3.5">Delivered</th>
                        <th className="p-3.5">Failed</th>
                        <th className="p-3.5">Sent At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pushCampaigns.map((c, idx) => (
                        <tr key={c.id}>
                          <td className="p-3.5 font-mono font-bold text-slate-700">{idx + 1}</td>
                          <td className="p-3.5 font-bold text-slate-900">{c.title}</td>
                          <td className="p-3.5 text-slate-600 max-w-xs truncate">{c.body}</td>
                          <td className="p-3.5 font-mono text-slate-500">{c.url || "/"}</td>
                          <td className="p-3.5 font-bold text-[#00A86B]">{c.sent_count}</td>
                          <td className="p-3.5 font-bold text-rose-500">{c.failed_count}</td>
                          <td className="p-3.5 text-slate-400">{new Date(c.created_at).toLocaleString("en-IN")}</td>
                        </tr>
                      ))}
                      {pushCampaigns.length === 0 && (
                        <tr>
                          <td colSpan={7} className="p-6 text-center text-slate-400">
                            No push notifications sent yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "cibil_api" && (
              <div className="space-y-6 max-w-3xl">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900">Live CIBIL API Integration</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Configure your bureau / CIBIL API endpoint. When enabled, CIBIL checks fetch live scores server-side while keeping credentials private.
                  </p>
                </div>

                <form onSubmit={saveCibilConfig} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cibilConfig.cibil_api_enabled === "1"}
                      onChange={(e) =>
                        setCibilConfig({ ...cibilConfig, cibil_api_enabled: e.target.checked ? "1" : "0" })
                      }
                      className="w-4 h-4 accent-[#0B5FFF]"
                    />
                    <div>
                      <span className="font-bold text-sm text-slate-900 block">Enable Live CIBIL API</span>
                      <span className="text-slate-500">
                        When unchecked, the built-in soft estimate generator is used.
                      </span>
                    </div>
                  </label>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">API Endpoint URL (POST JSON)</label>
                    <input
                      type="url"
                      value={cibilConfig.cibil_api_url}
                      onChange={(e) => setCibilConfig({ ...cibilConfig, cibil_api_url: e.target.value })}
                      placeholder="https://api.example.com/v1/cibil/score"
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Auth Header Name</label>
                      <input
                        value={cibilConfig.cibil_api_auth_header}
                        onChange={(e) => setCibilConfig({ ...cibilConfig, cibil_api_auth_header: e.target.value })}
                        placeholder="Authorization or x-api-key"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Response Score JSON Path</label>
                      <input
                        value={cibilConfig.cibil_api_score_path}
                        onChange={(e) => setCibilConfig({ ...cibilConfig, cibil_api_score_path: e.target.value })}
                        placeholder="score or data.credit_score"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">API Key / Bearer Token</label>
                      <input
                        type="password"
                        value={cibilConfig.cibil_api_key}
                        onChange={(e) => setCibilConfig({ ...cibilConfig, cibil_api_key: e.target.value })}
                        placeholder="Stored encrypted on server only"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">API Secret (Optional)</label>
                      <input
                        type="password"
                        value={cibilConfig.cibil_api_secret}
                        onChange={(e) => setCibilConfig({ ...cibilConfig, cibil_api_secret: e.target.value })}
                        placeholder="Optional client secret"
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingCibilConfig}
                    className="inline-flex items-center gap-2 bg-[#0B5FFF] hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    <KeyRound className="w-4 h-4" />
                    {savingCibilConfig ? "Saving..." : "Save CIBIL API Settings"}
                  </button>
                </form>
              </div>
            )}

            {tab === "products" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { k: "all", l: "All Products" },
                      { k: "credit_card", l: "Credit Cards" },
                      { k: "loan", l: "Loans" },
                      { k: "insurance", l: "Insurance" },
                      { k: "saving_account", l: "Saving Accounts" },
                      { k: "investment", l: "Investments" },
                      { k: "other", l: "Others" },
                    ].map((f) => (
                      <button
                        key={f.k}
                        onClick={() => setProductFilter(f.k)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                          productFilter === f.k ? "bg-[#0B5FFF] text-white" : "bg-white text-slate-700 border border-slate-200"
                        }`}
                      >
                        {f.l}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() =>
                      setEditingProduct({
                        type: "credit_card",
                        name: "",
                        provider: "",
                        category: "Cashback",
                        badge: "New Offer",
                        rate_or_fee: "",
                        max_amount_or_cover: "",
                        tenure_or_type: "",
                        min_cibil: 700,
                        rating: 4.7,
                        description: "",
                        featuresText: "",
                        is_featured: 1,
                        is_active: 1,
                        sort_order: 0,
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#0B5FFF] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products
                    .filter((p) => productFilter === "all" || p.type === productFilter)
                    .map((p) => (
                      <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase mb-1">
                            <span>{p.type.replace("_", " ")} • {p.provider}</span>
                            <span className={p.is_active ? "text-[#00A86B]" : "text-red-500"}>
                              {p.is_active ? "Active" : "Hidden"}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900">{p.name}</h3>
                          <p className="text-xs text-slate-500 mt-1">{p.rate_or_fee} • Min CIBIL {p.min_cibil}+</p>
                          <p className={`text-[11px] font-semibold mt-1.5 ${p.tracking_url ? "text-[#00A86B]" : "text-amber-600"}`}>
                            {p.tracking_url ? "Tracking URL Set" : "No Tracking URL"} • {p.pass_lead_id !== 0 ? "Lead ID: ON" : "Lead ID: OFF"}
                          </p>
                        </div>
                        <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                          <button
                            onClick={() =>
                              setEditingProduct({
                                ...p,
                                featuresText: p.features.join("\n"),
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5FFF] px-3 py-1.5 rounded-lg bg-blue-50 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-red-600 px-3 py-1.5 rounded-lg bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                </div>

                {editingProduct && (() => {
                  const pType = (editingProduct.type || "credit_card") as ProductItem["type"];
                  const cats = PRODUCT_CATEGORIES[pType] || [];
                  const cfg = PRODUCT_FIELD_CONFIG[pType] || PRODUCT_FIELD_CONFIG.credit_card;
                  const isCustomCat = editingProduct.category && !cats.includes(editingProduct.category);
                  return (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <form
                      onSubmit={saveProduct}
                      className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3 max-h-[90vh] overflow-y-auto"
                    >
                      <div className="flex items-center justify-between pb-2 border-b">
                        <h3 className="font-bold text-slate-900">
                          {editingProduct.id ? "Edit Product" : "Add New Product"}
                        </h3>
                        <button type="button" onClick={() => setEditingProduct(null)} className="cursor-pointer">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">Product Type *</label>
                          <select
                            value={pType}
                            onChange={(e) => {
                              const nextType = e.target.value as ProductItem["type"];
                              const firstCat = PRODUCT_CATEGORIES[nextType]?.[0] || "";
                              setEditingProduct({ ...editingProduct, type: nextType, category: firstCat });
                            }}
                            className="w-full border rounded-lg p-2"
                          >
                            <option value="credit_card">Credit Card</option>
                            <option value="loan">Loan</option>
                            <option value="insurance">Insurance</option>
                            <option value="saving_account">Saving Account</option>
                            <option value="investment">Investment (MF / Demat)</option>
                            <option value="other">Others</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Category *</label>
                          <select
                            value={isCustomCat ? "__custom__" : editingProduct.category || cats[0] || ""}
                            onChange={(e) => {
                              if (e.target.value === "__custom__") {
                                setEditingProduct({ ...editingProduct, category: "Custom Category" });
                              } else {
                                setEditingProduct({ ...editingProduct, category: e.target.value });
                              }
                            }}
                            className="w-full border rounded-lg p-2"
                          >
                            {cats.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                            <option value="__custom__">+ Custom Category...</option>
                          </select>
                          {isCustomCat && (
                            <input
                              required
                              placeholder="Enter custom category"
                              value={editingProduct.category || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                              className="w-full border rounded-lg p-2 mt-1.5"
                            />
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">{cfg.nameLabel}</label>
                          <input
                            required
                            value={editingProduct.name || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">{cfg.providerLabel}</label>
                          <input
                            required
                            value={editingProduct.provider || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, provider: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">{cfg.rateLabel}</label>
                          <input
                            required={cfg.rateReq}
                            value={editingProduct.rate_or_fee || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, rate_or_fee: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">{cfg.coverLabel}</label>
                          <input
                            required={cfg.coverReq}
                            value={editingProduct.max_amount_or_cover || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, max_amount_or_cover: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">
                            Min CIBIL {cfg.cibilReq ? "*" : "(Optional)"}
                          </label>
                          <input
                            type="number"
                            required={cfg.cibilReq}
                            value={editingProduct.min_cibil ?? 650}
                            onChange={(e) => setEditingProduct({ ...editingProduct, min_cibil: Number(e.target.value) })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="font-semibold block mb-1">Badge Pill</label>
                          <input
                            value={editingProduct.badge || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, badge: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">{cfg.tenureLabel}</label>
                          <input
                            required={cfg.tenureReq}
                            value={editingProduct.tenure_or_type || ""}
                            onChange={(e) => setEditingProduct({ ...editingProduct, tenure_or_type: e.target.value })}
                            className="w-full border rounded-lg p-2"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="font-semibold block mb-1">
                          Tracking URL (use {"{sub_aff_id}"} where Sub ID should pass)
                        </label>
                        <input
                          type="text"
                          placeholder="https://oralfish.o18.click/c?o=...&sub_aff_id={sub_aff_id}"
                          value={editingProduct.tracking_url || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, tracking_url: e.target.value })}
                          className="w-full border rounded-lg p-2 font-mono"
                        />
                      </div>

                      <div className="text-xs">
                        <label className="font-semibold block mb-1">Key Features (1 per line)</label>
                        <textarea
                          rows={3}
                          value={editingProduct.featuresText || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, featuresText: e.target.value })}
                          className="w-full border rounded-lg p-2"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        <label className="flex items-center gap-1.5 font-semibold text-[#0B5FFF]">
                          <input
                            type="checkbox"
                            checked={editingProduct.pass_lead_id !== 0}
                            onChange={(e) => setEditingProduct({ ...editingProduct, pass_lead_id: e.target.checked ? 1 : 0 })}
                          />
                          Pass Lead ID in Tracking URL
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold">
                          <input
                            type="checkbox"
                            checked={Boolean(editingProduct.is_featured)}
                            onChange={(e) => setEditingProduct({ ...editingProduct, is_featured: e.target.checked ? 1 : 0 })}
                          />
                          Featured on Homepage
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold">
                          <input
                            type="checkbox"
                            checked={editingProduct.is_active !== 0}
                            onChange={(e) => setEditingProduct({ ...editingProduct, is_active: e.target.checked ? 1 : 0 })}
                          />
                          Active
                        </label>
                      </div>

                      <button type="submit" className="w-full bg-[#0B5FFF] text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">
                        Save Product
                      </button>
                    </form>
                  </div>
                  );
                })()}
              </div>
            )}

            {tab === "services" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">Homepage Services &amp; Category Shelf</h2>
                  <button
                    onClick={() =>
                      setEditingService({
                        title: "",
                        category: "loans",
                        icon: "Sparkles",
                        badge: "NEW",
                        description: "",
                        href: "/loans",
                        is_active: 1,
                        sort_order: services.length + 1,
                      })
                    }
                    className="inline-flex items-center gap-1.5 bg-[#0B5FFF] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add Service
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map((s) => (
                    <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold text-[#00A86B]">{s.badge || "No Badge"}</span>
                        <span className="text-slate-400">Order #{s.sort_order}</span>
                      </div>
                      <h3 className="font-bold text-slate-900">{s.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                      <p className="text-[11px] font-mono text-slate-400 mt-2">{s.href}</p>
                      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                        <button
                          onClick={() => setEditingService(s)}
                          className="text-xs font-bold text-[#0B5FFF] px-3 py-1 rounded-lg bg-blue-50 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteService(s.id)}
                          className="text-xs font-bold text-red-600 px-3 py-1 rounded-lg bg-red-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {editingService && (
                  <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
                    <form onSubmit={saveService} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
                      <div className="flex items-center justify-between pb-2 border-b">
                        <h3 className="font-bold text-sm">{editingService.id ? "Edit Service" : "Add Service"}</h3>
                        <button type="button" onClick={() => setEditingService(null)} className="cursor-pointer">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <input
                        required
                        placeholder="Service Title"
                        value={editingService.title || ""}
                        onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                        className="w-full border rounded-lg p-2.5"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          placeholder="Badge (e.g. FREE, 0% GST)"
                          value={editingService.badge || ""}
                          onChange={(e) => setEditingService({ ...editingService, badge: e.target.value })}
                          className="w-full border rounded-lg p-2.5"
                        />
                        <input
                          placeholder="Icon (Gauge, CreditCard, Banknote, Home, ShieldCheck)"
                          value={editingService.icon || "Sparkles"}
                          onChange={(e) => setEditingService({ ...editingService, icon: e.target.value })}
                          className="w-full border rounded-lg p-2.5"
                        />
                      </div>
                      <input
                        required
                        placeholder="Link URL (e.g. /loans)"
                        value={editingService.href || ""}
                        onChange={(e) => setEditingService({ ...editingService, href: e.target.value })}
                        className="w-full border rounded-lg p-2.5"
                      />
                      <input
                        placeholder="Short Description"
                        value={editingService.description || ""}
                        onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                        className="w-full border rounded-lg p-2.5"
                      />
                      <button type="submit" className="w-full bg-[#0B5FFF] text-white font-bold py-2.5 rounded-xl cursor-pointer">
                        Save Service
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {tab === "settings" && settings && (
              <div className="space-y-6 max-w-4xl">
                <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Site &amp; Homepage CMS</h2>
                      <p className="text-xs text-slate-500">Changes reflect immediately across the entire website</p>
                    </div>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="inline-flex items-center gap-2 bg-[#0B5FFF] text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      {savingSettings ? "Saving..." : "Save & Publish"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {Object.entries(settings).map(([key, value]) => {
                      const isLong = key.includes("subtitle") || key.includes("disclaimer") || key.includes("address") || key.startsWith("content_");
                      return (
                        <div key={key} className={isLong ? "md:col-span-2" : ""}>
                          <label className="block font-bold text-slate-700 mb-1 uppercase tracking-wider text-[11px]">
                            {key.replace(/_/g, " ")}
                          </label>
                          {isLong ? (
                            <textarea
                              rows={key.startsWith("content_") ? 3 : 2}
                              value={value}
                              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                            />
                          ) : (
                            <input
                              value={value}
                              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                              className="w-full border border-slate-200 rounded-xl p-2.5 text-sm"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </form>

                <form onSubmit={updateDeletePassword} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Delete Protection Password</h3>
                    <p className="text-xs text-slate-500">
                      Required before deleting any Lead, Product, Service, or Content item. Must be at least 8 characters with uppercase, lowercase, number, and special character.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="password"
                      required
                      value={newDeletePwd}
                      onChange={(e) => setNewDeletePwd(e.target.value)}
                      placeholder="e.g. Secure@2026"
                      className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                    >
                      Set Delete Password
                    </button>
                  </div>
                  {deletePwdMsg && (
                    <p className="text-xs font-semibold text-[#0B5FFF]">{deletePwdMsg}</p>
                  )}
                </form>
              </div>
            )}

            {tab === "content" && (
              <div className="space-y-8">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h2 className="font-bold text-slate-900">Partner Banks &amp; Insurers ({partners.length})</h2>
                  <div className="flex flex-wrap gap-2">
                    <input
                      placeholder="Partner Name"
                      value={newPartner.name}
                      onChange={(e) => setNewPartner({ ...newPartner, name: e.target.value, logo_text: e.target.value.toUpperCase() })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <select
                      value={newPartner.category}
                      onChange={(e) => setNewPartner({ ...newPartner, category: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    >
                      <option value="Bank">Bank</option>
                      <option value="NBFC">NBFC</option>
                      <option value="Insurer">Insurer</option>
                    </select>
                    <button
                      onClick={() => {
                        if (!newPartner.name) return;
                        addContent("partner", newPartner);
                        setNewPartner({ name: "", category: "Bank", logo_text: "", accent_color: "#0B5FFF" });
                      }}
                      className="bg-[#0B5FFF] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                    >
                      Add Partner
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {partners.map((p) => (
                      <div key={p.id} className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold">
                        <span>{p.name}</span>
                        <button onClick={() => deleteContent("partner", p.id)} className="text-red-500 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h2 className="font-bold text-slate-900">FAQs ({faqs.length})</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      placeholder="Question"
                      value={newFaq.question}
                      onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Answer"
                      value={newFaq.answer}
                      onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <button
                      onClick={() => {
                        if (!newFaq.question) return;
                        addContent("faq", newFaq);
                        setNewFaq({ category: "CIBIL Score", question: "", answer: "" });
                      }}
                      className="bg-[#0B5FFF] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                    >
                      Add FAQ
                    </button>
                  </div>
                  <div className="space-y-2">
                    {faqs.map((f) => (
                      <div key={f.id} className="flex items-start justify-between gap-4 bg-slate-50 p-3 rounded-xl text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{f.question}</p>
                          <p className="text-slate-500 mt-0.5">{f.answer}</p>
                        </div>
                        <button onClick={() => deleteContent("faq", f.id)} className="text-red-500 shrink-0 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                  <h2 className="font-bold text-slate-900">Customer Testimonials ({testimonials.length})</h2>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                    <input
                      placeholder="Customer Name"
                      value={newTestimonial.name}
                      onChange={(e) => setNewTestimonial({ ...newTestimonial, name: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="City"
                      value={newTestimonial.city}
                      onChange={(e) => setNewTestimonial({ ...newTestimonial, city: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Review Quote"
                      value={newTestimonial.quote}
                      onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                      className="border rounded-lg px-3 py-2 text-xs"
                    />
                    <button
                      onClick={() => {
                        if (!newTestimonial.name || !newTestimonial.quote) return;
                        addContent("testimonial", { ...newTestimonial, product_used: "CIBIL & Offers" });
                        setNewTestimonial({ name: "", city: "", product_used: "", quote: "" });
                      }}
                      className="bg-[#0B5FFF] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                    >
                      Add Review
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {testimonials.map((t) => (
                      <div key={t.id} className="flex items-start justify-between gap-3 bg-slate-50 p-3 rounded-xl text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{t.name} ({t.city})</p>
                          <p className="text-slate-600 mt-0.5">{t.quote}</p>
                        </div>
                        <button onClick={() => deleteContent("testimonial", t.id)} className="text-red-500 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {pendingDelete && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
            <form onSubmit={confirmDelete} className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-base">Confirm Delete</h3>
                <button type="button" onClick={() => setPendingDelete(null)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Enter your Delete Protection Password to permanently delete {pendingDelete.label}.
              </p>
              <input
                type="password"
                required
                autoFocus
                value={deletePwd}
                onChange={(e) => setDeletePwd(e.target.value)}
                placeholder="Enter delete password"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
              {deleteError && <p className="text-xs font-semibold text-red-600">{deleteError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
