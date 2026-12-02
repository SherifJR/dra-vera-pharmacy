import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductImage, StockBadge } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { AddToCartButton } from "@/components/add-to-cart";
import { DirectOrderForm } from "@/components/direct-order-form";
import { getProduct, listProducts } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { getT } from "@/lib/i18n-server";
import { store, whatsappLink } from "@/lib/store";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const t = await getT();
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const product = await getProduct(productId);
  if (!product) notFound();

  const related = (await listProducts({ category: product.category }))
    .filter((item) => item.id !== product.id)
    .slice(0, 3);

  const available = product.available;

  return (
    <>
      <SiteHeader active="shop" />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <nav className="flex items-center gap-2 text-xs text-ink-soft">
            <Link href="/" className="hover:text-brand">{t("Shop")}</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/?category=${encodeURIComponent(product.category)}#products`} className="hover:text-brand">{product.category}</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-ink">{product.name}</span>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.6rem] border border-sand bg-white">
                <ProductImage src={product.image} alt={product.name} className="aspect-square w-full" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-cream px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">{product.category}</span>
                <StockBadge available={available} withCount />
              </div>
              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{product.name}</h1>
              <p className="mt-3 text-2xl font-bold tracking-tight text-brand">{formatPrice(product.price)}</p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">{product.description || t("No description provided yet.")}</p>
              <div id="order" className="mt-6 scroll-mt-24 card p-5 sm:p-6">
                <h2 className="text-lg font-bold text-ink">
                  {t(available > 0 ? "Order this product" : "Book this product")}
                </h2>
                <p className="mt-1 text-xs text-ink-soft">
                  {t(
                    available > 0
                      ? "Place your order now and we will contact you to confirm."
                      : "This item is sold out. Send a booking and we will contact you when it is back.",
                  )}
                </p>
                <div className="mt-4">
                  <DirectOrderForm productId={product.id} available={available} />
                </div>
              </div>
              {available > 0 && (
                <div className="mt-5 card p-5 sm:p-6">
                  <h2 className="text-lg font-bold text-ink">{t("Add to cart")}</h2>
                  <p className="mt-1 text-xs text-ink-soft">
                    {t("Prefer to collect items? Add this to your cart and checkout everything together.")}
                  </p>
                  <div className="mt-4">
                    <AddToCartButton productId={product.id} available={available} />
                  </div>
                </div>
              )}
              <div className="mt-5 rounded-2xl border border-sand bg-cream-soft px-4 py-4 text-sm text-ink-soft">
                <p className="font-semibold text-ink">{t("Questions about this item?")}</p>
                <p className="mt-1 text-xs leading-relaxed">
                  {t("Message {name} on WhatsApp at {phone}.", { name: store.name, phone: store.phone })}
                </p>
                <a href={whatsappLink(t('Hello! I have a question about "{name}".', { name: product.name }))} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-xs font-semibold text-brand hover:underline">{t("Ask about this product →")}</a>
              </div>
            </div>
          </div>
          {related.length > 0 && (
            <section className="mt-16">
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight text-ink">{t("More in {category}", { category: product.category })}</h2>
                <Link href={`/?category=${encodeURIComponent(product.category)}#products`} className="text-sm font-semibold text-brand hover:underline">{t("View all")}</Link>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => <ProductCard key={item.id} product={item} />)}
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
