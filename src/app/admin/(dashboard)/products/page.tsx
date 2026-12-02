import Link from "next/link";
import { countProducts, listCategories, listProducts } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { getT } from "@/lib/i18n-server";
import { Pagination } from "@/components/pagination";
import { ProductImage } from "@/components/product-image";
import { ProductRowActions } from "@/components/product-row-actions";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Products") };
}

const PAGE_SIZE = 20;

type ProductsProps = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

export default async function AdminProductsPage({ searchParams }: ProductsProps) {
  const { q = "", page: pageParam } = await searchParams;
  const t = await getT();
  const search = q.trim();
  const requestedPage = Number(pageParam);
  const requested = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const total = await countProducts({ includeInactive: true, search });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requested, totalPages);

  const [products, categories] = await Promise.all([
    listProducts({
      includeInactive: true,
      search,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
    listCategories(),
  ]);

  const hrefFor = (value: number) => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (value > 1) params.set("page", String(value));
    const query = params.toString();
    return query ? `/admin/products?${query}` : "/admin/products";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {t("Inventory")}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("Products")}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {t("Add as many products as you like and keep stock counts up to date.")}
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          {t("+ Add product")}
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form action="/admin/products" method="get" className="flex w-full gap-2 sm:max-w-md">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t("Search products…")}
            className="field"
            aria-label={t("Search products")}
          />
          <button type="submit" className="btn btn-primary shrink-0">
            {t("Search")}
          </button>
          {q && (
            <Link href="/admin/products" className="btn btn-secondary shrink-0">
              {t("Clear")}
            </Link>
          )}
        </form>
        <p className="text-xs text-ink-soft">
          {t(total === 1 ? "{count} product" : "{count} products", { count: total })}
        </p>
      </div>

      <section className="card overflow-hidden">
        {products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold text-ink">{t("No products found.")}</p>
            <p className="mt-1.5 text-sm text-ink-soft">
              {search ? t("Try a different search.") : t("Add your first product to get started.")}
            </p>
            <Link href="/admin/products/new" className="btn btn-primary mt-5">
              {t("+ Add product")}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left text-sm">
              <thead className="border-b border-sand bg-cream-soft text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t("Product")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Price")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Stock")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Available")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Status")}</th>
                  <th className="px-5 py-3 text-right font-semibold">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70">
                {products.map((product) => (
                  <tr key={product.id} className="align-middle">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          className="h-11 w-11 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">
                            {product.name}
                          </p>
                          <p className="text-[0.68rem] text-ink-soft">
                            {product.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-ink">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-3 py-3 text-ink">{product.stock}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${
                          product.available <= 0
                            ? "bg-[#fbe7e4] text-[#a33b33]"
                            : product.available <= 5
                              ? "bg-accent-soft text-[#8a5a12]"
                              : "bg-[#e4f2e9] text-[#1c6b4a]"
                        }`}
                      >
                        {product.available}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {product.active ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                          {t("Visible")}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                          <span className="h-1.5 w-1.5 rounded-full bg-ink-soft/60" />
                          {t("Hidden")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <ProductRowActions
                        id={product.id}
                        active={product.active}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {products.length > 0 && (
        <Pagination page={page} totalPages={totalPages} hrefFor={hrefFor} />
      )}

      <p className="text-xs text-ink-soft">
        {t("Categories in use:")} {categories.length > 0 ? categories.join(", ") : t("none yet")}.
      </p>
    </div>
  );
}
