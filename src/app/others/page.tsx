import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function OthersPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const others = getProducts({ type: "other", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={others}
          initialCategory={params.category || "All"}
          typeLabel="Other Offers"
          title="Other Financial Products & Partner Offers"
          subtitle="Explore curated additional financial offers and services tailored to your profile."
          categoryContent={settings.content_other}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
