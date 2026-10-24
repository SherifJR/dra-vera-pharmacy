import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { listCategories, listProducts } from "@/lib/data";
import { store, whatsappLink } from "@/lib/store";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { q = "", category = "All" } = await searchParams;
  const [products, categories, allProducts] = await Promise.all([
    listProducts({ search: q.trim(), category }),
    listCategories(),
    listProducts(),
  ]);
  const showcase = allProducts.filter((p) => p.image).slice(0, 3);

  const categoryHref = (value: string) => {
    const params = new URLSearchParams();
    if (value && value !== "All") params.set("category", value);
    if (q.trim()) params.set("q", q.trim());
    const query = params.toString();
    return query ? `/?${query}#products` : "/#products";
  };

  return (
    <>
      <SiteHeader active="shop" />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {store.name} pharmacy shop
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
                Everyday care,
                <br />
                <span className="text-brand">thoughtfully stocked.</span>
              </h1>
              <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-ink-soft">
                Browse by category, add to cart, and checkout. Order in stock items
                or book anything sold out — we will contact you by phone.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="#products" className="btn btn-primary px-6 py-3">
                  Shop essentials
                </Link>
                <Link href="/cart" className="btn btn-secondary px-6 py-3">
                  View cart
                </Link>
              </div>

              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-sand pt-6 text-sm">
                {[
                  ["Cash", "on delivery"],
                  ["Live", "stock counts"],
                  ["Booking", "for sold out"],
                ].map(([title, sub]) => (
                  <div key={title}>
                    <dt className="font-semibold text-ink">{title}</dt>
                    <dd className="text-xs text-ink-soft">{sub}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-brand-soft/70" />
              <div className="relative grid grid-cols-2 gap-4">
                {showcase[0] && (
                  <div className="col-span-2 overflow-hidden rounded-[1.6rem] border border-sand bg-white shadow-[0_24px_60px_-40px_rgba(20,38,30,0.5)]">
                    <ProductImage
                      src={showcase[0].image}
                      alt={showcase[0].name}
                      className="h-56 w-full"
                    />
                  </div>
                )}
                {showcase.slice(1).map((product) => (
                  <div
                    key={product.id}
                    className="overflow-hidden rounded-[1.4rem] border border-sand bg-white shadow-sm"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="h-40 w-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="products"
          className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 pt-6 sm:px-6"
        >
          <div className="flex flex-col gap-5 border-t border-sand pt-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                The shelf
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Shop by category
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {products.length} product{products.length === 1 ? "" : "s"}
                {q.trim() ? ` matching “${q.trim()}”` : ""}.
              </p>
            </div>

            <form action="/" method="get" className="flex w-full gap-2 sm:w-auto">
              {category !== "All" && (
                <input type="hidden" name="category" value={category} />
              )}
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search products…"
                className="field sm:w-64"
                aria-label="Search products"
              />
              <button type="submit" className="btn btn-primary shrink-0">
                Search
              </button>
            </form>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href={categoryHref("All")}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                category === "All"
                  ? "border-brand bg-brand text-white"
                  : "border-sand bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
              }`}
            >
              All
            </Link>
            {categories.map((item) => (
              <Link
                key={item}
                href={categoryHref(item)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  category === item
                    ? "border-brand bg-brand text-white"
                    : "border-sand bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
                }`}
              >
                {item}
              </Link>
            ))}
          </div>

          {products.length === 0 ? (
            <div className="mt-8 rounded-[1.35rem] border border-dashed border-sand bg-white/70 px-6 py-16 text-center">
              <p className="text-lg font-semibold text-ink">
                Nothing matched that search.
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
                Try a different keyword or browse all categories.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/#products" className="btn btn-secondary">
                  Clear filters
                </Link>
                <a
                  href={whatsappLink("Hello! I am looking for a product.")}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <section
          id="how-it-works"
          className="mx-auto mt-20 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6"
        >
          <div className="rounded-[1.6rem] border border-sand bg-cream-soft p-6 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Simple by design
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              How to order
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Browse categories",
                  body: "Shop by category with live stock shown on each product.",
                },
                {
                  step: "02",
                  title: "Add to cart & checkout",
                  body: "Sign in with Google, add items, and send your request from the cart.",
                },
                {
                  step: "03",
                  title: "Order or book",
                  body: "Available items become orders. Out of stock items become bookings — we contact you by phone.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-sand bg-white p-5"
                >
                  <span className="text-xs font-bold tracking-[0.2em] text-accent">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto mt-10 w-full max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[1.6rem] bg-brand px-6 py-10 text-white sm:px-10">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Need something not listed?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  Message us on WhatsApp at {store.phone}.
                </p>
              </div>
              <a
                href={whatsappLink(
                  "Hello! I would like to ask about a product that is not on the website.",
                )}
                target="_blank"
                rel="noreferrer"
                className="btn shrink-0 bg-white px-6 py-3 text-brand hover:bg-cream"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
