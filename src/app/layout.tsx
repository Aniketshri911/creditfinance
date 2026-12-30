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
  return {
    title: `${settings.brand_name || "Credit Finance"} — Free CIBIL Score, Credit Cards, Loans & Insurance`,
    description: settings.tagline || "India's Trusted Credit, Loan & Insurance Marketplace",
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
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <UtmTracker />
        {children}
        <CookieConsent />
        <WelcomeCibilPopup />
        <PushNotificationPrompt />
      </body>
    </html>
  );
}
