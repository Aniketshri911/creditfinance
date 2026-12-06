import { getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CibilClientPage } from "@/components/CibilClientPage";

export const dynamic = "force-dynamic";

export default function CibilScorePage() {
  const settings = getSiteSettings();
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <CibilClientPage />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
