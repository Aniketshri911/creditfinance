import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const loans = getProducts({ type: "loan", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={loans}
          initialCategory={params.category || "All"}
          typeLabel="Loans"
          title="Instant Personal, Home & Business Loans"
          subtitle="Compare interest rates, processing fees, and maximum loan amounts across India's top banks & NBFCs."
          categoryContent={settings.content_loan}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
