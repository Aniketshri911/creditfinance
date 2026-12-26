import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function InvestmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const investments = getProducts({ type: "investment", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={investments}
          initialCategory={params.category || "All"}
          typeLabel="Investments"
          title="Mutual Funds & Free Demat Accounts"
          subtitle="Start zero-commission Mutual Fund SIPs and open a Demat account for stocks, ETFs, and IPOs."
          categoryContent={settings.content_investment}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
