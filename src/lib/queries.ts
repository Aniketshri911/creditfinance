import { getDb } from "./db";

export interface SiteSettings {
  brand_name: string;
  tagline: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_text: string;
  secondary_cta_text: string;
  primary_color: string;
  accent_color: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  promo_banner_title: string;
  promo_banner_subtitle: string;
  trust_users_count: string;
  trust_partners_count: string;
  trust_rating: string;
  footer_disclaimer: string;
  [key: string]: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  icon: string;
  badge: string;
  description: string;
  href: string;
  is_active: number;
  sort_order: number;
}

export interface ProductItem {
  id: number;
  type: "credit_card" | "loan" | "insurance" | "saving_account" | "investment" | "other";
  slug: string;
  name: string;
  provider: string;
  category: string;
  badge: string;
  rate_or_fee: string;
  max_amount_or_cover: string;
  tenure_or_type: string;
  min_cibil: number;
  rating: number;
  features: string[];
  description: string;
  tracking_url: string;
  pass_lead_id: number;
  is_featured: number;
  is_active: number;
  sort_order: number;
}

export interface PartnerItem {
  id: number;
  name: string;
  category: string;
  logo_text: string;
  accent_color: string;
  is_active: number;
  sort_order: number;
}

export interface TestimonialItem {
  id: number;
  name: string;
  city: string;
  product_used: string;
  rating: number;
  quote: string;
  is_active: number;
}

export interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: number;
}

export interface CibilCheckRecord {
  id: number;
  reference_id: string;
  full_name: string;
  mobile: string;
  email: string;
  pan: string;
  dob: string;
  employment_type: string;
  monthly_income: number;
  score: number;
  score_band: string;
  utilization_pct: number;
  payment_history_pct: number;
  credit_age_years: number;
  active_accounts: number;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  aff_id?: string;
  sub_aff_id?: string;
  tid?: string;
  ip_address?: string;
  created_at: string;
}

export interface LeadRecord {
  id: number;
  reference_id: string;
  cibil_check_id: number | null;
  full_name: string;
  mobile: string;
  email: string;
  pan: string;
  city: string;
  product_type: string;
  product_id: number | null;
  product_name: string;
  cibil_score: number | null;
  monthly_income: number;
  loan_amount: number;
  sub_id: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  aff_id?: string;
  sub_aff_id?: string;
  tid?: string;
  ip_address?: string;
  status: string;
  notes: string;
  created_at: string;
}

function parseFeatures(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

const PRIVATE_SETTING_KEYS = new Set([
  "delete_password_hash",
  "vapid_private_key",
  "cibil_api_key",
  "cibil_api_secret",
]);

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as {
    key: string;
    value: string;
  }[];
  const map: Record<string, string> = {};
  for (const row of rows) {
    if (PRIVATE_SETTING_KEYS.has(row.key)) continue;
    map[row.key] = row.value;
  }
  return map as SiteSettings;
}

function toPlain<T extends object>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as T) }));
}

export function getServices(activeOnly = true): ServiceItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM services ORDER BY sort_order ASC, id ASC";
  return toPlain<ServiceItem>(db.prepare(sql).all());
}

export function getProducts(
  options: {
    type?: "credit_card" | "loan" | "insurance" | "saving_account" | "investment" | "other";
    category?: string;
    featuredOnly?: boolean;
    activeOnly?: boolean;
  } = {}
): ProductItem[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (options.activeOnly !== false) {
    conditions.push("is_active = 1");
  }
  if (options.type) {
    conditions.push("type = ?");
    params.push(options.type);
  }
  if (options.category && options.category !== "All") {
    conditions.push("category = ?");
    params.push(options.category);
  }
  if (options.featuredOnly) {
    conditions.push("is_featured = 1");
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM products ${where} ORDER BY sort_order ASC, id ASC`)
    .all(...params) as unknown as (Omit<ProductItem, "features"> & { features: string })[];

  return rows.map((r) => ({
    ...r,
    features: parseFeatures(r.features),
  }));
}

export function getProductBySlug(slug: string): ProductItem | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM products WHERE slug = ? LIMIT 1")
    .get(slug) as unknown as (Omit<ProductItem, "features"> & { features: string }) | undefined;
  if (!row) return null;
  return { ...row, features: parseFeatures(row.features) };
}

export function getPartners(activeOnly = true): PartnerItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM partners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM partners ORDER BY sort_order ASC, id ASC";
  return toPlain<PartnerItem>(db.prepare(sql).all());
}

export function getTestimonials(activeOnly = true): TestimonialItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM testimonials WHERE is_active = 1 ORDER BY id DESC"
    : "SELECT * FROM testimonials ORDER BY id DESC";
  return toPlain<TestimonialItem>(db.prepare(sql).all());
}

export function getFaqs(activeOnly = true): FaqItem[] {
  const db = getDb();
  const sql = activeOnly
    ? "SELECT * FROM faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM faqs ORDER BY sort_order ASC, id ASC";
  return toPlain<FaqItem>(db.prepare(sql).all());
}

export function getMatchedOffersForScore(score: number) {
  const all = getProducts({ activeOnly: true });
  const cards = all
    .filter((p) => p.type === "credit_card")
    .sort((a, b) => {
      const aEligible = score >= a.min_cibil ? 1 : 0;
      const bEligible = score >= b.min_cibil ? 1 : 0;
      if (aEligible !== bEligible) return bEligible - aEligible;
      return b.min_cibil - a.min_cibil;
    });

  const loans = all
    .filter((p) => p.type === "loan")
    .sort((a, b) => {
      const aEligible = score >= a.min_cibil ? 1 : 0;
      const bEligible = score >= b.min_cibil ? 1 : 0;
      if (aEligible !== bEligible) return bEligible - aEligible;
      return b.min_cibil - a.min_cibil;
    });

  const insurance = all.filter((p) => p.type === "insurance");
  const savingAccounts = all.filter((p) => p.type === "saving_account");
  const investments = all.filter((p) => p.type === "investment");
  const others = all.filter((p) => p.type === "other");

  return { cards, loans, insurance, savingAccounts, investments, others };
}
