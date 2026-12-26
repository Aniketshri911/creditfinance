import { getProducts, getSiteSettings } from "@/lib/queries";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCatalogClient } from "@/components/ProductCatalogClient";

export const dynamic = "force-dynamic";

export default async function SavingAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const settings = getSiteSettings();
  const accounts = getProducts({ type: "saving_account", activeOnly: true });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar settings={settings} />
      <main className="flex-1">
        <ProductCatalogClient
          products={accounts}
          initialCategory={params.category || "All"}
          typeLabel="Saving Accounts"
          title="High-Interest & Zero-Balance Digital Saving Accounts"
          subtitle="Open your digital savings account in minutes with video KYC and earn up to 7.25% p.a. interest."
          categoryContent={settings.content_saving_account}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
