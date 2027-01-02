import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "credit_finance.db");

declare global {
  var __creditFinanceDb: DatabaseSync | undefined;
}

function createConnection(): DatabaseSync {
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedDatabase(db);
  return db;
}

export function getDb(): DatabaseSync {
  if (!globalThis.__creditFinanceDb) {
    globalThis.__creditFinanceDb = createConnection();
  }
  return globalThis.__creditFinanceDb;
}

export function getNextCfId(attribution?: {
  aff_id?: string;
  sub_aff_id?: string;
  tid?: string;
}): string {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE;");
  try {
    db.prepare("INSERT OR IGNORE INTO counters (key, value) VALUES ('cf550_counter', -1)").run();
    db.prepare("UPDATE counters SET value = value + 1 WHERE key = 'cf550_counter'").run();
    const row = db.prepare("SELECT value FROM counters WHERE key = 'cf550_counter'").get() as {
      value: number;
    };
    const prefixRow = db
      .prepare("SELECT value FROM site_settings WHERE key = 'lead_id_prefix' LIMIT 1")
      .get() as { value: string } | undefined;
    db.exec("COMMIT;");

    const prefix = (prefixRow?.value || "CF55").trim() || "CF55";
    const baseId = `${prefix}${row.value}`;
    const parts = [baseId];
    if (attribution?.aff_id) parts.push(attribution.aff_id.trim());
    if (attribution?.sub_aff_id) parts.push(attribution.sub_aff_id.trim());
    if (attribution?.tid) parts.push(attribution.tid.trim());
    return parts.join("_");
  } catch (e) {
    db.exec("ROLLBACK;");
    throw e;
  }
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'CreditCard',
      badge TEXT DEFAULT '',
      description TEXT DEFAULT '',
      href TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      provider TEXT NOT NULL,
      category TEXT NOT NULL,
      badge TEXT DEFAULT '',
      rate_or_fee TEXT NOT NULL,
      max_amount_or_cover TEXT NOT NULL,
      tenure_or_type TEXT NOT NULL,
      min_cibil INTEGER NOT NULL DEFAULT 650,
      rating REAL NOT NULL DEFAULT 4.7,
      features TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      tracking_url TEXT NOT NULL DEFAULT '',
      pass_lead_id INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS partners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      logo_text TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#0B5FFF',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      product_used TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS cibil_checks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT DEFAULT '',
      pan TEXT NOT NULL,
      dob TEXT DEFAULT '',
      employment_type TEXT NOT NULL DEFAULT 'Salaried',
      monthly_income INTEGER NOT NULL DEFAULT 50000,
      score INTEGER NOT NULL,
      score_band TEXT NOT NULL,
      utilization_pct INTEGER NOT NULL,
      payment_history_pct INTEGER NOT NULL,
      credit_age_years REAL NOT NULL,
      active_accounts INTEGER NOT NULL,
      utm_source TEXT DEFAULT 'Organic',
      utm_medium TEXT DEFAULT '',
      utm_campaign TEXT DEFAULT '',
      utm_content TEXT DEFAULT '',
      aff_id TEXT DEFAULT '',
      sub_aff_id TEXT DEFAULT '',
      tid TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT UNIQUE NOT NULL,
      cibil_check_id INTEGER,
      full_name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT DEFAULT '',
      pan TEXT DEFAULT '',
      city TEXT DEFAULT '',
      product_type TEXT NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      cibil_score INTEGER,
      monthly_income INTEGER DEFAULT 0,
      loan_amount INTEGER DEFAULT 0,
      sub_id TEXT DEFAULT '',
      utm_source TEXT DEFAULT 'Organic',
      utm_medium TEXT DEFAULT '',
      utm_campaign TEXT DEFAULT '',
      utm_content TEXT DEFAULT '',
      aff_id TEXT DEFAULT '',
      sub_aff_id TEXT DEFAULT '',
      tid TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS counters (
      key TEXT PRIMARY KEY,
      value INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS push_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subscriber_key TEXT UNIQUE NOT NULL,
      subscription_json TEXT DEFAULT '',
      permission TEXT NOT NULL DEFAULT 'granted',
      user_agent TEXT DEFAULT '',
      ip_address TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS push_campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      url TEXT NOT NULL DEFAULT '/',
      sent_count INTEGER NOT NULL DEFAULT 0,
      failed_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin'
    );
  `);

  const prodCols = db.prepare("PRAGMA table_info(products)").all() as { name: string }[];
  if (!prodCols.some((c) => c.name === "tracking_url")) {
    db.exec("ALTER TABLE products ADD COLUMN tracking_url TEXT NOT NULL DEFAULT '';");
  }
  if (!prodCols.some((c) => c.name === "pass_lead_id")) {
    db.exec("ALTER TABLE products ADD COLUMN pass_lead_id INTEGER NOT NULL DEFAULT 1;");
  }
  const leadCols = db.prepare("PRAGMA table_info(leads)").all() as { name: string }[];
  for (const col of ["pan", "sub_id", "ip_address", "utm_source", "utm_medium", "utm_campaign", "utm_content", "aff_id", "sub_aff_id", "tid"]) {
    if (!leadCols.some((c) => c.name === col)) {
      const def = col === "utm_source" ? "'Organic'" : "''";
      db.exec(`ALTER TABLE leads ADD COLUMN ${col} TEXT DEFAULT ${def};`);
    }
  }
  const cibCols = db.prepare("PRAGMA table_info(cibil_checks)").all() as { name: string }[];
  for (const col of ["ip_address", "utm_source", "utm_medium", "utm_campaign", "utm_content", "aff_id", "sub_aff_id", "tid"]) {
    if (!cibCols.some((c) => c.name === col)) {
      const def = col === "utm_source" ? "'Organic'" : "''";
      db.exec(`ALTER TABLE cibil_checks ADD COLUMN ${col} TEXT DEFAULT ${def};`);
    }
  }
  const pushCols = db.prepare("PRAGMA table_info(push_subscribers)").all() as { name: string }[];
  if (!pushCols.some((c) => c.name === "subscription_json")) {
    db.exec("ALTER TABLE push_subscribers ADD COLUMN subscription_json TEXT DEFAULT '';");
  }
  db.prepare("INSERT OR IGNORE INTO counters (key, value) VALUES ('cf550_counter', -1)").run();
}

function seedDatabase(db: DatabaseSync) {
  const settingsCount = db.prepare("SELECT COUNT(*) as cnt FROM site_settings").get() as { cnt: number };
  if (settingsCount.cnt === 0) {
    const defaultSettings: Record<string, string> = {
      brand_name: "Credit Finance",
      tagline: "India's Trusted Credit, Loan & Insurance Marketplace",
      hero_badge: "FREE CIBIL SCORE WORTH ₹1,200",
      hero_title: "Check Your Free CIBIL Score & Unlock Pre-Approved Offers",
      hero_subtitle:
        "Compare 50+ Top Banks & Insurers for Credit Cards, Personal Loans & Insurance. 100% Digital, Zero Spam, Zero Impact on Your Credit Score.",
      hero_cta_text: "Check Free CIBIL Score",
      secondary_cta_text: "Explore All Offers",
      primary_color: "#0B5FFF",
      accent_color: "#00A86B",
      phone: "+91-8763145320",
      email: "info@creditfinance.in",
      whatsapp: "+91-8763145320",
      address: "Plot No. 5, Second Floor, Industrial Area, Tilak Nagar, New Delhi, 110018",
      promo_banner_title: "Personal Loans Starting @ 10.25% p.a.",
      promo_banner_subtitle: "Instant digital approval up to ₹50 Lakhs with minimal paperwork.",
      trust_users_count: "15 Lakh+",
      trust_partners_count: "50+",
      trust_rating: "4.8 / 5",
      footer_disclaimer:
        "Credit Finance is an independent digital financial marketplace. Checking your CIBIL score on our platform is a soft enquiry and does not affect your credit score.",
      content_credit_card:
        "A Credit Card is a revolving line of credit issued by banks that lets you make cashless purchases, earn reward points or cashback, and build a strong CIBIL score when bills are paid on time. Compare joining fees, reward rates, airport lounge access, and lifetime-free offers before applying.",
      content_loan:
        "Loans provide quick access to funds for personal needs, home purchase, business expansion, education, or vehicle purchase. Comparing interest rates, processing fees, and repayment tenures across multiple banks helps you choose the lowest EMI option suited to your CIBIL profile.",
      content_insurance:
        "Insurance protects you and your family against unexpected medical emergencies, life uncertainties, travel disruptions, and vehicle or home damage. Comparing term life, health, and motor plans ensures comprehensive coverage at the most competitive premium.",
      content_saving_account:
        "Digital Bank Accounts (Saving & Current) let you manage daily transactions, earn high interest on idle balances, and access instant UPI, NEFT, and debit card services with minimal or zero balance requirements.",
      content_investment:
        "Investments like Mutual Funds, Demat Accounts, and Fixed Deposits help grow your wealth systematically over time. Start zero-commission SIPs, invest in equities and IPOs, or lock in guaranteed returns with high-rated FDs.",
      content_other:
        "Explore additional curated financial products, credit-building solutions, and partner offers tailored to your profile.",
    };

    const insertSetting = db.prepare("INSERT INTO site_settings (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(defaultSettings)) {
      insertSetting.run(k, v);
    }
  } else {
    db.prepare("UPDATE site_settings SET value = '+91-8763145320' WHERE key IN ('phone', 'whatsapp') AND value IN ('+91 1800-120-4590', '+91 98765-43210')").run();
    db.prepare("UPDATE site_settings SET value = 'info@creditfinance.in' WHERE key = 'email' AND value = 'support@creditfinance.in'").run();
    db.prepare("UPDATE site_settings SET value = 'Plot No. 5, Second Floor, Industrial Area, Tilak Nagar, New Delhi, 110018' WHERE key = 'address' AND value LIKE 'Tower B%'").run();
    const extraContent: Record<string, string> = {
      content_credit_card:
        "A Credit Card is a revolving line of credit issued by banks that lets you make cashless purchases, earn reward points or cashback, and build a strong CIBIL score when bills are paid on time. Compare joining fees, reward rates, airport lounge access, and lifetime-free offers before applying.",
      content_loan:
        "Loans provide quick access to funds for personal needs, home purchase, business expansion, education, or vehicle purchase. Comparing interest rates, processing fees, and repayment tenures across multiple banks helps you choose the lowest EMI option suited to your CIBIL profile.",
      content_insurance:
        "Insurance protects you and your family against unexpected medical emergencies, life uncertainties, travel disruptions, and vehicle or home damage. Comparing term life, health, and motor plans ensures comprehensive coverage at the most competitive premium.",
      content_saving_account:
        "Digital Bank Accounts (Saving & Current) let you manage daily transactions, earn high interest on idle balances, and access instant UPI, NEFT, and debit card services with minimal or zero balance requirements.",
      content_investment:
        "Investments like Mutual Funds, Demat Accounts, and Fixed Deposits help grow your wealth systematically over time. Start zero-commission SIPs, invest in equities and IPOs, or lock in guaranteed returns with high-rated FDs.",
      content_other:
        "Explore additional curated financial products, credit-building solutions, and partner offers tailored to your profile.",
    };
    const ins = db.prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(extraContent)) {
      ins.run(k, v);
    }
  }
  const defaultDeleteHash = bcrypt.hashSync("Delete@2026", 10);
  db.prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES ('delete_password_hash', ?)").run(defaultDeleteHash);
  db.prepare("INSERT OR IGNORE INTO site_settings (key, value) VALUES ('lead_id_prefix', 'CF55')").run();

  const servicesCount = db.prepare("SELECT COUNT(*) as cnt FROM services").get() as { cnt: number };
  if (servicesCount.cnt === 0) {
    const insertService = db.prepare(
      "INSERT INTO services (slug, title, category, icon, badge, description, href, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)"
    );
    const seedServices = [
      ["free-cibil-score", "Free CIBIL Score", "tools", "Gauge", "FREE", "Instant credit report & health analysis", "/cibil-score", 1],
      ["credit-cards", "Credit Cards", "credit_cards", "CreditCard", "Lifetime Free", "Compare cashback, travel & UPI cards", "/credit-cards", 2],
      ["personal-loan", "Personal Loan", "loans", "Banknote", "Highest Approval", "Instant funds up to ₹50L @ 10.25%*", "/loans?category=Personal+Loan", 3],
      ["home-loan", "Home Loan", "loans", "Home", "Lowest Rate", "Rates starting 8.35%* p.a.", "/loans?category=Home+Loan", 4],
      ["business-loan", "Business Loan", "loans", "Briefcase", "Quick Disbursal", "Collateral-free MSME working capital", "/loans?category=Business+Loan", 5],
      ["term-insurance", "Term Life Insurance", "insurance", "ShieldCheck", "0% GST*", "₹1 Crore cover starting ₹490/mo", "/insurance?category=Term+Life", 6],
      ["health-insurance", "Health Insurance", "insurance", "HeartPulse", "Upto 25% Off", "Cashless treatment across 14,000+ hospitals", "/insurance?category=Health+Insurance", 7],
      ["motor-insurance", "Car & Bike Insurance", "insurance", "Car", "Upto 85% Off", "Instant policy in 2 minutes", "/insurance?category=Motor+Insurance", 8],
      ["rupay-upi-cards", "RuPay UPI Cards", "credit_cards", "Smartphone", "Scan & Pay", "Link credit card directly to UPI apps", "/credit-cards?category=UPI+RuPay", 9],
      ["saving-account", "Saving Account", "saving_accounts", "Landmark", "Up to 7.5% p.a.", "Zero-balance & high-interest digital savings", "/saving-accounts", 10],
      ["investment", "Investment", "investments", "TrendingUp", "MF & Demat", "Mutual Funds SIP & Free Demat Accounts", "/investments", 11],
      ["emi-calculators", "EMI & Eligibility", "tools", "Calculator", "Smart Tools", "Plan loans & monthly EMIs accurately", "/calculators", 12],
    ];
    for (const s of seedServices) {
      insertService.run(...s);
    }
  } else {
    db.prepare(
      "INSERT OR IGNORE INTO services (slug, title, category, icon, badge, description, href, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)"
    ).run("saving-account", "Saving Account", "saving_accounts", "Landmark", "Up to 7.5% p.a.", "Zero-balance & high-interest digital savings", "/saving-accounts", 10);
    db.prepare(
      "INSERT OR IGNORE INTO services (slug, title, category, icon, badge, description, href, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)"
    ).run("investment", "Investment", "investments", "TrendingUp", "MF & Demat", "Mutual Funds SIP & Free Demat Accounts", "/investments", 11);
  }

  const productsCount = db.prepare("SELECT COUNT(*) as cnt FROM products").get() as { cnt: number };
  if (productsCount.cnt === 0) {
    const insertProduct = db.prepare(
      `INSERT INTO products (type, slug, name, provider, category, badge, rate_or_fee, max_amount_or_cover, tenure_or_type, min_cibil, rating, features, description, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    );

    const seedProducts = [
      [
        "credit_card",
        "hdfc-millennia-credit-card",
        "HDFC Millennia Credit Card",
        "HDFC Bank",
        "Cashback",
        "Best Seller",
        "₹1,000/yr (Waived on ₹1L spend)",
        "5% Cashback on Amazon & Flipkart",
        "Cashback & Shopping",
        730,
        4.8,
        JSON.stringify(["5% Cashback on Amazon, Flipkart, Swiggy & Zomato", "1% Cashback on all offline & wallet spends", "8 Complimentary Domestic Lounge visits/year"]),
        "Ideal everyday cashback credit card for online shoppers and salaried professionals.",
        1,
        1,
      ],
      [
        "credit_card",
        "sbi-cashback-credit-card",
        "SBI Cashback Credit Card",
        "State Bank of India",
        "Cashback",
        "5% Flat Cashback",
        "₹999/yr",
        "Up to ₹5,000/mo Cashback",
        "Online Cashback",
        740,
        4.9,
        JSON.stringify(["Flat 5% cashback on all online spends without merchant restriction", "1% cashback on offline spends", "Auto-credit cashback directly to statement"]),
        "India's highest-rated flat online cashback card with zero merchant caps.",
        1,
        2,
      ],
      [
        "credit_card",
        "idfc-first-classic-card",
        "IDFC FIRST Classic Credit Card",
        "IDFC FIRST Bank",
        "Lifetime Free",
        "Lifetime Free",
        "₹0 (Lifetime Free)",
        "10X Reward Points",
        "Rewards & Lifestyle",
        700,
        4.7,
        JSON.stringify(["Zero joining and zero annual fee forever", "Up to 10X reward points that never expire", "Interest-free ATM cash withdrawal for 45 days"]),
        "Great starter & everyday card with zero annual fee and non-expiring rewards.",
        1,
        3,
      ],
      [
        "credit_card",
        "axis-ace-credit-card",
        "Axis Bank ACE Credit Card",
        "Axis Bank",
        "Utility & Bills",
        "5% on Bills",
        "₹499/yr",
        "5% Cashback on GPay Bills",
        "Bill Pay & Dining",
        720,
        4.7,
        JSON.stringify(["5% cashback on utility bills & DTH via Google Pay", "4% cashback on Swiggy, Zomato & Ola", "1.5% unlimited cashback on all other spends"]),
        "Best card for monthly utility bills, food delivery, and everyday UPI/POS spends.",
        0,
        4,
      ],
      [
        "credit_card",
        "icici-coral-rupay-upi",
        "ICICI Coral RuPay UPI Card",
        "ICICI Bank",
        "UPI RuPay",
        "UPI Enabled",
        "₹500/yr (LTF on Offers)",
        "2X Rewards on UPI",
        "RuPay UPI Credit",
        690,
        4.6,
        JSON.stringify(["Scan & pay any merchant QR via UPI", "25% discount on BookMyShow & Inox tickets", "1 complimentary railway & airport lounge access/quarter"]),
        "Seamless UPI-linked credit card for daily merchant QR payments.",
        0,
        5,
      ],
      [
        "credit_card",
        "sbm-step-up-fd-card",
        "SBM Step-Up FD Credit Card",
        "SBM Bank",
        "FD Backed",
        "100% Approval",
        "₹0 Joining Fee",
        "7.25% p.a. FD Interest",
        "Secured / Score Builder",
        550,
        4.6,
        JSON.stringify(["Guaranteed approval against ₹5,000+ Fixed Deposit", "Builds & boosts your CIBIL score fast", "Instant virtual RuPay UPI card"]),
        "Designed for users with low or no CIBIL score to build credit history safely.",
        0,
        6,
      ],

      [
        "loan",
        "hdfc-instant-personal-loan",
        "HDFC Express Personal Loan",
        "HDFC Bank",
        "Personal Loan",
        "10-Sec Disbursal*",
        "10.50% - 14.50% p.a.",
        "Up to ₹40 Lakhs",
        "12 to 60 Months",
        725,
        4.9,
        JSON.stringify(["Pre-approved disbursal in 10 seconds for eligible users", "100% paperless digital KYC", "Flexible EMI tenure up to 5 years"]),
        "Fast personal loan for salaried employees with competitive interest rates.",
        1,
        1,
      ],
      [
        "loan",
        "icici-personal-loan",
        "ICICI Bank Personal Loan",
        "ICICI Bank",
        "Personal Loan",
        "Highest Approval",
        "10.65% - 16.00% p.a.",
        "Up to ₹50 Lakhs",
        "12 to 72 Months",
        710,
        4.8,
        JSON.stringify(["Minimal documentation with instant e-approval", "No collateral or guarantor needed", "Part-prepayment flexibility available"]),
        "High-ticket personal loan for weddings, medical emergencies, or debt consolidation.",
        1,
        2,
      ],
      [
        "loan",
        "sbi-regular-home-loan",
        "SBI Privilege Home Loan",
        "State Bank of India",
        "Home Loan",
        "Lowest Rate",
        "8.40% - 9.15% p.a.",
        "Up to ₹10 Crore",
        "Up to 30 Years",
        720,
        4.8,
        JSON.stringify(["Zero prepayment penalty on floating rates", "Special interest concession for women borrowers", "Daily reducing balance calculation"]),
        "Trusted low-interest home loan for buying, constructing, or transferring your home loan.",
        1,
        3,
      ],
      [
        "loan",
        "bajaj-finserv-business-loan",
        "Bajaj Finserv Business Loan",
        "Bajaj Finserv",
        "Business Loan",
        "Quick Disbursal",
        "14.00% - 21.00% p.a.",
        "Up to ₹55 Lakhs",
        "12 to 84 Months",
        685,
        4.6,
        JSON.stringify(["Collateral-free working capital for MSMEs", "Flexi Hybrid facility — pay interest only on used limit", "Approval within 24 hours"]),
        "Flexible business financing for inventory, expansion, and cash-flow management.",
        0,
        4,
      ],
      [
        "loan",
        "axis-loan-against-property",
        "Axis Bank Loan Against Property",
        "Axis Bank",
        "Loan Against Property",
        "High LTV",
        "9.25% - 11.50% p.a.",
        "Up to ₹5 Crore",
        "Up to 20 Years",
        700,
        4.7,
        JSON.stringify(["Up to 75% of property market value", "Overdraft & term loan options", "Doorstep document collection"]),
        "Unlock your residential or commercial property value at low secured interest rates.",
        0,
        5,
      ],

      [
        "insurance",
        "hdfc-life-click-2-protect",
        "HDFC Life Click 2 Protect Super",
        "HDFC Life",
        "Term Life",
        "99.5% Claim Ratio",
        "Starts @ ₹490/mo",
        "₹1 Cr - ₹10 Cr Cover",
        "Term Life (Up to Age 85)",
        650,
        4.9,
        JSON.stringify(["99.5% claim settlement ratio", "Return of premium & critical illness rider options", "Tax benefits under Section 80C & 10(10D)"]),
        "Comprehensive pure protection term plan securing your family's financial future.",
        1,
        1,
      ],
      [
        "insurance",
        "tata-aia-sampoorna-raksha",
        "Tata AIA Sampoorna Raksha Supreme",
        "Tata AIA",
        "Term Life",
        "Upto 15% Off",
        "Starts @ ₹525/mo",
        "₹1 Cr - ₹5 Cr Cover",
        "Term + Whole Life",
        650,
        4.8,
        JSON.stringify(["Instant claim payout on terminal illness", "15% discount for women & salaried profiles", "Pay till 60, stay covered till 100"]),
        "Trusted Tata AIA term insurance with flexible payout options for nominees.",
        0,
        2,
      ],
      [
        "insurance",
        "niva-bupa-reassure-2",
        "Niva Bupa ReAssure 2.0",
        "Niva Bupa Health",
        "Health Insurance",
        "Unlimited Restore",
        "Starts @ ₹640/mo",
        "₹10 Lakh - ₹1 Cr Cover",
        "Individual & Family Floater",
        600,
        4.8,
        JSON.stringify(["Lock the clock — pay premium for your entry age until first claim", "Booster+ carries forward 100% unused sum insured", "30-minute cashless approval across 10,000+ hospitals"]),
        "Next-gen health plan with age-lock advantage and unlimited sum insured restoration.",
        1,
        3,
      ],
      [
        "insurance",
        "star-health-family-optima",
        "Star Family Health Optima",
        "Star Health",
        "Health Insurance",
        "14,000+ Hospitals",
        "Starts @ ₹590/mo",
        "₹5 Lakh - ₹25 Lakh Cover",
        "Family Floater",
        600,
        4.7,
        JSON.stringify(["Covers entire family under single affordable premium", "Automatic restoration of sum insured up to 3 times", "Free annual preventive health check-up"]),
        "India's popular family health insurance with widest cashless hospital network.",
        0,
        4,
      ],
      [
        "insurance",
        "hdfc-ergo-car-comprehensive",
        "HDFC Ergo Comprehensive Car Shield",
        "HDFC Ergo",
        "Motor Insurance",
        "Upto 85% NCB",
        "Starts @ ₹2,094/yr",
        "Zero Dep + Roadside Assist",
        "1 Year / 3 Year Policy",
        550,
        4.8,
        JSON.stringify(["Cashless repair at 8,000+ network garages", "Zero Depreciation & Engine Protector add-ons", "Instant digital policy issuance in 2 mins"]),
        "Complete own-damage and third-party protection for your car.",
        1,
        5,
      ],
      [
        "insurance",
        "icici-lombard-two-wheeler",
        "ICICI Lombard Two-Wheeler Shield",
        "ICICI Lombard",
        "Motor Insurance",
        "Instant Policy",
        "Starts @ ₹538/yr",
        "Comprehensive + PA Cover",
        "1 Year / 5 Year Policy",
        550,
        4.7,
        JSON.stringify(["Instant paperless renewal without inspection", "₹15 Lakh Personal Accident owner-driver cover", "24x7 claim support & cashless garages"]),
        "Affordable bike & scooter insurance with instant digital download.",
        0,
        6,
      ],
    ];

    for (const p of seedProducts) {
      insertProduct.run(...p);
    }
  }

  const extraProducts = [
    [
      "saving_account",
      "idfc-first-savings-account",
      "IDFC FIRST Digital Savings Account",
      "IDFC FIRST Bank",
      "High Interest",
      "Up to 7.25% p.a.",
      "Zero Fee Banking",
      "Monthly Interest Credit",
      "Instant Video KYC",
      600,
      4.8,
      JSON.stringify(["Monthly interest payouts up to 7.25% p.a.", "Zero fees on 30+ common banking services", "Free unlimited ATM withdrawals across India"]),
      "High-yield digital savings account with monthly interest credit and instant video KYC.",
      1,
      1,
    ],
    [
      "saving_account",
      "kotak-811-zero-balance",
      "Kotak 811 Zero Balance Account",
      "Kotak Mahindra Bank",
      "Zero Balance",
      "Zero Balance",
      "Up to 4% p.a.",
      "Virtual Debit Card",
      "Open in 3 Mins",
      550,
      4.7,
      JSON.stringify(["Zero minimum balance requirement", "Free virtual debit card for online shopping", "Instant UPI & mobile banking activation"]),
      "Popular zero-balance digital savings account opened in 3 minutes with Aadhaar & PAN.",
      0,
      2,
    ],
    [
      "investment",
      "zerodha-kite-demat",
      "Zerodha Demat & Trading Account",
      "Zerodha",
      "Demat Account",
      "₹0 Equity Delivery",
      "₹0 Delivery Brokerage",
      "Stocks, ETFs & IPOs",
      "Online Account Opening",
      550,
      4.9,
      JSON.stringify(["Zero brokerage on equity delivery investments", "Direct Mutual Funds via Coin with 0% commission", "Fast IPO applications via UPI"]),
      "India's leading discount broker Demat account for stocks, IPOs, and direct mutual funds.",
      1,
      1,
    ],
    [
      "investment",
      "groww-mutual-funds-sip",
      "Direct Mutual Funds & SIPs",
      "Groww / Partner AMCs",
      "Mutual Funds",
      "0% Commission",
      "Starts @ ₹100/mo SIP",
      "ELSS, Index & Equity",
      "Flexible SIP",
      550,
      4.8,
      JSON.stringify(["0% commission on Direct Mutual Fund plans", "Start SIP with as little as ₹100/month", "Save up to ₹46,800 tax under Section 80C (ELSS)"]),
      "Build long-term wealth with top-rated Equity, Index, and Tax-Saving ELSS Mutual Funds.",
      1,
      2,
    ],
    [
      "investment",
      "angel-one-free-demat",
      "Angel One Free Demat Account",
      "Angel One",
      "Demat Account",
      "Free AMC 1st Year",
      "₹0 Account Opening",
      "Stocks, F&O & Mutual Funds",
      "Instant e-KYC",
      550,
      4.7,
      JSON.stringify(["₹0 account opening & free 1st year AMC", "ARQ Prime smart investment recommendations", "Seamless Mutual Fund & Sovereign Gold Bond investing"]),
      "All-in-one Demat and Mutual Fund investment account for beginners and active investors.",
      0,
      3,
    ],
    [
      "loan",
      "hdfc-credila-education-loan",
      "HDFC Credila Education Loan",
      "HDFC Credila",
      "Education Loan",
      "100% Tuition Cover",
      "9.50% - 11.75% p.a.",
      "Up to ₹1.5 Crore",
      "Up to 15 Years",
      650,
      4.8,
      JSON.stringify(["Covers tuition, living & travel expenses in India & abroad", "Tax benefit under Section 80E", "Flexible moratorium period"]),
      "Dedicated education loan for Indian and overseas universities.",
      0,
      7,
    ],
    [
      "loan",
      "icici-auto-loan",
      "ICICI Bank Auto Loan",
      "ICICI Bank",
      "Auto Loan",
      "90% On-Road",
      "8.90% - 11.00% p.a.",
      "Up to ₹1 Crore",
      "12 to 84 Months",
      680,
      4.7,
      JSON.stringify(["Up to 90% on-road funding for new & used cars", "Fast digital sanction", "Attractive fixed interest rates"]),
      "Quick auto loan for new and pre-owned vehicles.",
      0,
      8,
    ],
    [
      "insurance",
      "lic-jeevan-umang-life",
      "LIC Jeevan Umang Life Plan",
      "LIC of India",
      "Life Insurance",
      "Whole Life Cover",
      "Starts @ ₹1,200/mo",
      "₹25 Lakh - ₹2 Cr Cover",
      "Whole Life (Up to Age 100)",
      600,
      4.8,
      JSON.stringify(["Guaranteed annual survival benefits after premium term", "Lump-sum maturity & death benefit", "Tax benefits under 80C & 10(10D)"]),
      "Trusted whole-life protection plus savings plan.",
      0,
      7,
    ],
    [
      "insurance",
      "tata-aig-travel-guard",
      "Tata AIG International Travel Guard",
      "Tata AIG",
      "Travel Insurance",
      "Instant Policy",
      "Starts @ ₹450/trip",
      "Up to $500,000 Medical",
      "Single / Multi-Trip",
      550,
      4.8,
      JSON.stringify(["Covers medical emergencies, flight delays & lost baggage", "Schengen & worldwide compliant", "24x7 global cashless assistance"]),
      "Comprehensive international & domestic travel protection.",
      0,
      8,
    ],
    [
      "insurance",
      "bajaj-allianz-home-shield",
      "Bajaj Allianz My Home Insurance",
      "Bajaj Allianz",
      "Home Insurance",
      "Upto 25% Off",
      "Starts @ ₹80/mo",
      "₹50 Lakh - ₹5 Cr Cover",
      "1 to 10 Years",
      550,
      4.7,
      JSON.stringify(["Protects structure & household contents against fire, flood & theft", "Covers jewellery & electronics", "Quick claim settlement"]),
      "Affordable protection for homeowners and tenants.",
      0,
      9,
    ],
    [
      "investment",
      "bajaj-finance-fixed-deposit",
      "Bajaj Finance Digital Fixed Deposit",
      "Bajaj Finserv",
      "Fixed Deposit",
      "Up to 8.60% p.a.",
      "8.25% - 8.60% p.a.",
      "₹15,000 to ₹5 Crore",
      "12 to 60 Months",
      550,
      4.9,
      JSON.stringify(["CRISIL AAA/STABLE highest safety rating", "Extra 0.25% p.a. for senior citizens", "Flexible monthly, quarterly or maturity payout"]),
      "High-yield corporate Fixed Deposit with guaranteed returns.",
      0,
      4,
    ],
    [
      "saving_account",
      "icici-smart-current-account",
      "ICICI InstaBIZ Current Account",
      "ICICI Bank",
      "Current Account",
      "Zero Balance*",
      "Free NEFT / RTGS",
      "Unlimited Digital Txns",
      "For Businesses & MSMEs",
      600,
      4.8,
      JSON.stringify(["Instant digital current account opening", "Free NEFT, RTGS & IMPS collections", "Integrated GST & vendor payout tools"]),
      "Smart business current account for proprietors, startups, and MSMEs.",
      0,
      3,
    ],
  ];

  const insertExtra = db.prepare(
    `INSERT OR IGNORE INTO products (type, slug, name, provider, category, badge, rate_or_fee, max_amount_or_cover, tenure_or_type, min_cibil, rating, features, description, is_featured, is_active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const ep of extraProducts) {
    insertExtra.run(...ep);
  }

  const partnersCount = db.prepare("SELECT COUNT(*) as cnt FROM partners").get() as { cnt: number };
  if (partnersCount.cnt === 0) {
    const insertPartner = db.prepare(
      "INSERT INTO partners (name, category, logo_text, accent_color, is_active, sort_order) VALUES (?, ?, ?, ?, 1, ?)"
    );
    const seedPartners = [
      ["HDFC Bank", "Bank", "HDFC BANK", "#004C8F", 1],
      ["ICICI Bank", "Bank", "ICICI Bank", "#F37E20", 2],
      ["State Bank of India", "Bank", "SBI", "#22409A", 3],
      ["Axis Bank", "Bank", "AXIS BANK", "#97144D", 4],
      ["Kotak Mahindra Bank", "Bank", "kotak", "#ED1C24", 5],
      ["IDFC FIRST Bank", "Bank", "IDFC FIRST", "#9C1D26", 6],
      ["Bajaj Finserv", "NBFC", "BAJAJ FINSERV", "#0072BC", 7],
      ["SBM Bank", "Bank", "SBM bank", "#1A3B70", 8],
      ["HDFC Life", "Insurer", "HDFC Life", "#005E9E", 9],
      ["Tata AIA Life", "Insurer", "TATA AIA", "#004A8F", 10],
      ["Niva Bupa", "Insurer", "niva bupa", "#00A19B", 11],
      ["Star Health", "Insurer", "STAR HEALTH", "#1B3D8B", 12],
    ];
    for (const pt of seedPartners) {
      insertPartner.run(...pt);
    }
  }

  const testimonialsCount = db.prepare("SELECT COUNT(*) as cnt FROM testimonials").get() as { cnt: number };
  if (testimonialsCount.cnt === 0) {
    const insertTest = db.prepare(
      "INSERT INTO testimonials (name, city, product_used, rating, quote, is_active) VALUES (?, ?, ?, ?, ?, 1)"
    );
    const seedTestimonials = [
      ["Rohan Sharma", "Bengaluru", "CIBIL Score + HDFC Millennia", 5, "Checked my free CIBIL score in 30 seconds and immediately saw pre-approved cards. Got my HDFC Millennia card approved in 2 days without a single spam call."],
      ["Priya Nair", "Mumbai", "Personal Loan", 5, "My score was 765, and Credit Finance matched me with a 10.65% personal loan offer. Money was in my account within 24 hours."],
      ["Amit Verma", "Delhi NCR", "Term & Health Insurance", 5, "Comparing 10+ insurers side by side made choosing our family health floater effortless. Zero hidden charges and great advisor support."],
      ["Sneha Kulkarni", "Pune", "SBM FD Credit Card", 5, "I had no credit history yet. Credit Finance recommended the FD-backed RuPay card, and in 6 months my CIBIL score crossed 740!"],
    ];
    for (const t of seedTestimonials) {
      insertTest.run(...t);
    }
  }

  const faqsCount = db.prepare("SELECT COUNT(*) as cnt FROM faqs").get() as { cnt: number };
  if (faqsCount.cnt === 0) {
    const insertFaq = db.prepare(
      "INSERT INTO faqs (category, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, 1)"
    );
    const seedFaqs = [
      ["CIBIL Score", "Does checking my CIBIL score on Credit Finance reduce my score?", "No! Checking your credit score here is a soft enquiry, which has zero impact on your CIBIL score. Only hard enquiries made by banks when you formally apply for credit affect your score.", 1],
      ["CIBIL Score", "What is a good CIBIL score for instant loan & credit card approval?", "A CIBIL score of 750 or above is considered excellent and unlocks the lowest interest rates and highest approval odds. Scores between 700–749 are good, while 650–699 still qualify for several NBFC loans and secured cards.", 2],
      ["Credit Cards", "How does Credit Finance match me with credit cards?", "Right after your CIBIL check, our matching engine compares your credit score, income band, and employment type against 50+ bank eligibility criteria to show cards you have the highest chance of getting approved for.", 3],
      ["Loans", "How fast can I get a Personal Loan disbursed?", "Pre-approved digital personal loans from partner banks are disbursed in as little as 10 seconds to 24 hours after e-KYC verification.", 4],
      ["Insurance", "Is there any extra fee for buying insurance through Credit Finance?", "Zero extra cost. You get direct insurer pricing along with online discounts and dedicated claims assistance.", 5],
    ];
    for (const f of seedFaqs) {
      insertFaq.run(...f);
    }
  }

  const adminCount = db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as { cnt: number };
  if (adminCount.cnt === 0) {
    const hash = bcrypt.hashSync("Admin@123", 10);
    db.prepare("INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)").run(
      "admin@creditfinance.in",
      "Super Admin",
      hash,
      "super_admin"
    );
  }

  const cibilCount = db.prepare("SELECT COUNT(*) as cnt FROM cibil_checks").get() as { cnt: number };
  if (cibilCount.cnt === 0) {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO cibil_checks (reference_id, full_name, mobile, email, pan, dob, employment_type, monthly_income, score, score_band, utilization_pct, payment_history_pct, credit_age_years, active_accounts, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run("CF-51", "Rahul Mehta", "9811223344", "rahul.m@example.com", "ABCDE1234F", "1994-05-12", "Salaried", 85000, 778, "Excellent", 18, 100, 5.4, 4, now);

    db.prepare(
      `INSERT INTO cibil_checks (reference_id, full_name, mobile, email, pan, dob, employment_type, monthly_income, score, score_band, utilization_pct, payment_history_pct, credit_age_years, active_accounts, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run("CF-52", "Ananya Singh", "9876501234", "ananya.s@example.com", "FGHIJ5678K", "1996-11-20", "Self-Employed", 60000, 712, "Good", 34, 96, 3.2, 3, now);

    db.prepare(
      `INSERT INTO leads (reference_id, cibil_check_id, full_name, mobile, email, pan, city, product_type, product_id, product_name, cibil_score, monthly_income, loan_amount, sub_id, status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run("CF-53", 1, "Rahul Mehta", "9811223344", "rahul.m@example.com", "ABCDE1234F", "Gurugram", "credit_card", 1, "HDFC Millennia Credit Card", 778, 85000, 0, "CF-53", "Approved", "Pre-approved via CIBIL funnel", now);

    db.prepare(
      `INSERT INTO leads (reference_id, cibil_check_id, full_name, mobile, email, pan, city, product_type, product_id, product_name, cibil_score, monthly_income, loan_amount, sub_id, status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run("CF-54", 2, "Ananya Singh", "9876501234", "ananya.s@example.com", "FGHIJ5678K", "Mumbai", "loan", 7, "HDFC Express Personal Loan", 712, 60000, 500000, "CF-54", "Contacted", "Requested 5L for 36 months", now);
  }

  db.prepare("DELETE FROM products WHERE slug = 'kotak-new-car-loan' OR category = 'Car Loan'").run();
  db.prepare("UPDATE cibil_checks SET reference_id = 'CF-51' WHERE reference_id = 'CF-CIB-1001'").run();
  db.prepare("UPDATE cibil_checks SET reference_id = 'CF-52' WHERE reference_id = 'CF-CIB-1002'").run();
  db.prepare("UPDATE leads SET reference_id = 'CF-53', sub_id = 'CF-53' WHERE reference_id = 'CF-LD-5001'").run();
  db.prepare("UPDATE leads SET reference_id = 'CF-54', sub_id = 'CF-54' WHERE reference_id = 'CF-LD-5002'").run();
}
