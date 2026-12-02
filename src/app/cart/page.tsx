import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartView } from "@/components/cart-view";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Cart") };
}

export default async function CartPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader active="cart" />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t("Cart")}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {t("Review items and send your request.")}
          </p>
          <div className="mt-6">
            <CartView />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
