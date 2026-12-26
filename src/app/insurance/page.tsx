import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function InsurancePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const plans = getProducts({ type: "insurance", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={plans}
          initialCategory={params.category || "All"}
          typeLabel="Insurance"
          title="Protect Your Family with Term, Health & Motor Insurance"
          subtitle="Compare plans from 50+ IRDAI-regulated insurers with lowest price guarantee and dedicated claim assistance."
          categoryContent={settings.content_insurance}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
