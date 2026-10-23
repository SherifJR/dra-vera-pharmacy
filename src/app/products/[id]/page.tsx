import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductImage, StockBadge } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { OrderForm } from "@/components/order-form";
import { getProduct, listProducts } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { store, whatsappLink } from "@/lib/store";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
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
            <Link href="/" className="hover:text-brand">
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/?category=${encodeURIComponent(product.category)}#products`}
              className="hover:text-brand"
            >
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-ink">{product.name}</span>
          </nav>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.6rem] border border-sand bg-white">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="aspect-square w-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-[0.72rem] text-ink-soft">
                {[
                  ["Cash on delivery", "Pay when it arrives"],
                  ["Store pickup", "Free and fast"],
                  ["Easy booking", "Sold out? Reserve it"],
                ].map(([title, sub]) => (
                  <div
                    key={title}
                    className="rounded-xl border border-sand bg-white px-2 py-3"
                  >
                    <p className="font-semibold text-ink">{title}</p>
                    <p className="mt-1">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-cream px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  {product.category}
                </span>
                <StockBadge available={available} withCount />
              </div>

              <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-3 text-2xl font-bold tracking-tight text-brand">
                {formatPrice(product.price)}
              </p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-soft">
                {product.description || "No description provided yet."}
              </p>

              <div className="mt-6">
                <OrderForm
                  productId={product.id}
                  price={product.price}
                  available={available}
                  mode={available > 0 ? "order" : "booking"}
                />
              </div>

              <div className="mt-5 rounded-2xl border border-sand bg-cream-soft px-4 py-4 text-sm text-ink-soft">
                <p className="font-semibold text-ink">Questions about this item?</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Message {store.name} on WhatsApp at {store.phone} and we will
                  help you choose.
                </p>
                <a
                  href={whatsappLink(
                    `Hello! I have a question about "${product.name}".`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex text-xs font-semibold text-brand hover:underline"
                >
                  Ask about this product →
                </a>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-16">
              <div className="flex items-end justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight text-ink">
                  More in {product.category}
                </h2>
                <Link
                  href={`/?category=${encodeURIComponent(product.category)}#products`}
                  className="text-sm font-semibold text-brand hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
