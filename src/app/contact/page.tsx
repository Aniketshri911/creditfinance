import { getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactClientPage } from "@/components/ContactClientPage";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const settings = getSiteSettings();
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ContactClientPage settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
