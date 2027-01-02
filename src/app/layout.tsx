import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/queries";
import { UtmTracker } from "@/components/UtmTracker";
import { CookieConsent } from "@/components/CookieConsent";
import { WelcomeCibilPopup } from "@/components/WelcomeCibilPopup";
import { PushNotificationPrompt } from "@/components/PushNotificationPrompt";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSiteSettings();
  const brand = settings.brand_name || "Credit Finance";
  const description =
    settings.tagline ||
    "Check your free CIBIL score online with zero credit impact and compare pre-approved Credit Cards, Loans, Insurance, Saving Accounts & Investments in India.";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.creditfinance.in";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${brand} — Free CIBIL Score, Credit Cards, Loans & Insurance`,
      template: `%s | ${brand}`,
    },
    description,
    keywords: [
      "free CIBIL score check",
      "check CIBIL score online India",
      "CIBIL score without impact",
      "credit card offers",
      "personal loan India",
      "Credit Finance",
    ],
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: brand,
      title: `${brand} — Free CIBIL Score & Pre-Approved Offers`,
      description,
      images: ["/cf-logo.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: "/cf-logo.png",
      shortcut: "/cf-logo.png",
      apple: "/cf-logo.png",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.creditfinance.in";
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    name: settings.brand_name || "Credit Finance",
    url: siteUrl,
    logo: `${siteUrl}/cf-logo.png`,
    description:
      settings.tagline ||
      "Free CIBIL score check and comparison marketplace for Credit Cards, Personal Loans, Home Loans, Insurance, Saving Accounts, and Investments in India.",
    areaServed: "IN",
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <UtmTracker />
        {children}
        <CookieConsent />
        <WelcomeCibilPopup />
        <PushNotificationPrompt />
      </body>
    </html>
  );
}
