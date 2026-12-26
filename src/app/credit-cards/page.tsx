import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function CreditCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const cards = getProducts({ type: "credit_card", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={cards}
          initialCategory={params.category || "All"}
          typeLabel="Credit Cards"
          title="Compare & Apply for India's Best Credit Cards"
          subtitle="Filter by cashback, lifetime free, RuPay UPI, or FD-backed score builder cards matched to your CIBIL score."
          categoryContent={settings.content_credit_card}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
