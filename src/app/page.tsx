import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { Pagination } from "@/components/pagination";
import { countProducts, listCategories, listProducts } from "@/lib/data";
import { getT } from "@/lib/i18n-server";
import { store, whatsappLink } from "@/lib/store";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

type HomeProps = {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { q = "", category = "All", page: pageParam } = await searchParams;
  const t = await getT();
  const search = q.trim();
  const requestedPage = Number(pageParam);
  const requested = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const total = await countProducts({ search, category });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requested, totalPages);

  const [products, categories, allProducts] = await Promise.all([
    listProducts({
      search,
      category,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    listCategories(),
    listProducts(),
  ]);
  const showcase = allProducts.filter((p) => p.image).slice(0, 3);

  const buildHref = (value: string, pageNumber: number) => {
    const params = new URLSearchParams();
    if (value && value !== "All") params.set("category", value);
    if (search) params.set("q", search);
    if (pageNumber > 1) params.set("page", String(pageNumber));
    const query = params.toString();
    return query ? `/?${query}#products` : "/#products";
  };

  const categoryHref = (value: string) => buildHref(value, 1);

  return (
    <>
      <SiteHeader active="shop" />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {t("{name} pharmacy shop", { name: store.name })}
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
                {t("Everyday care,")}
                <br />
                <span className="text-brand">{t("thoughtfully stocked.")}</span>
              </h1>
              <p className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-ink-soft">
                {t(
                  "Browse by category and order in-stock items directly, or book anything sold out. Prefer to shop several items? Use the cart.",
                )}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="#products" className="btn btn-primary px-6 py-3">
                  {t("Shop essentials")}
                </Link>
                <Link href="/cart" className="btn btn-secondary px-6 py-3">
                  {t("View cart")}
                </Link>
              </div>

              <dl className="mt-9 grid max-w-sm grid-cols-2 gap-4 border-t border-sand pt-6 text-sm">
                {[
                  [t("Live"), t("stock counts")],
                  [t("Booking"), t("for sold out")],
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
                  <div className="col-span-2 overflow-hidden rounded-[1.6rem] border border-sand bg-white shadow-[0_24px_60px_-40px_rgba(43,33,26,0.5)]">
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
                {t("The shelf")}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {t("Shop by category")}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {t(total === 1 ? "{count} product" : "{count} products", {
                  count: total,
                })}
                {search ? t(" matching “{query}”", { query: search }) : ""}.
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
                placeholder={t("Search products…")}
                className="field sm:w-64"
                aria-label={t("Search products")}
              />
              <button type="submit" className="btn btn-primary shrink-0">
                {t("Search")}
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
              {t("All")}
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
                {t("Nothing matched that search.")}
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
                {t("Try a different keyword or browse all categories.")}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/#products" className="btn btn-secondary">
                  {t("Clear filters")}
                </Link>
                <a
                  href={whatsappLink(t("Hello! I am looking for a product."))}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  {t("Ask on WhatsApp")}
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                hrefFor={(value) => buildHref(category, value)}
              />
            </>
          )}
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
