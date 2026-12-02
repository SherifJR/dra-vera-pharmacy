import Link from "next/link";
import { getDashboardStats, listOrders, listProducts } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { StatusBadge, TypeBadge } from "@/components/order-badges";
import { ProductImage } from "@/components/product-image";
import { getLocale, getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const t = await getT();
  const locale = await getLocale();
  const [stats, recentOrders, products] = await Promise.all([
    getDashboardStats(),
    listOrders({ limit: 8 }),
    listProducts(),
  ]);
  const lowStock = products
    .filter((product) => product.available <= 5)
    .slice(0, 5);

  const cards = [
    {
      label: t("Active products"),
      value: stats.activeProducts.toString(),
      hint: t("Visible in the shop"),
      tone: "bg-brand-soft text-brand",
    },
    {
      label: t("Units in stock"),
      value: stats.stockUnits.toString(),
      hint: t("Across all products"),
      tone: "bg-cream text-ink-soft",
    },
    {
      label: t("Pending orders"),
      value: stats.pendingOrders.toString(),
      hint: t("Need confirmation"),
      tone: "bg-accent-soft text-[#8a5a12]",
    },
    {
      label: t("Bookings waiting"),
      value: stats.pendingBookings.toString(),
      hint: t("Restock & notify"),
      tone: "bg-[#efe6f7] text-[#6d4b8f]",
    },
    {
      label: t("Customers"),
      value: stats.customers.toString(),
      hint: t("Registered customers"),
      tone: "bg-[#e4f2e9] text-[#1c6b4a]",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {t("Overview")}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("Welcome back")}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {t("Manage categories, products, orders/bookings, customers and sales.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/categories" className="btn btn-secondary">
            {t("Categories")}
          </Link>
          <Link href="/admin/products/new" className="btn btn-primary">
            {t("+ Add product")}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">
                {card.label}
              </p>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-ink">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-ink-soft">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-sand px-5 py-4">
            <h2 className="font-semibold text-ink">{t("Recent activity")}</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-brand hover:underline"
            >
              {t("View all →")}
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-ink-soft">
              {t("No orders or bookings yet.")}
            </p>
          ) : (
            <ul className="divide-y divide-sand/70">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <ProductImage
                    src={order.product_image}
                    alt={order.product_name}
                    className="h-11 w-11 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-ink">
                        {order.customer_name}
                      </p>
                      <TypeBadge type={order.type} />
                    </div>
                    <p className="truncate text-xs text-ink-soft">
                      {order.quantity} × {order.product_name}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-sm font-semibold text-ink">
                      {formatPrice(order.quantity * order.product_price)}
                    </p>
                    <p className="text-[0.68rem] text-ink-soft">
                      {formatDate(order.created_at, locale)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} type={order.type} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-semibold text-ink">{t("Completed revenue")}</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-brand">
              {formatPrice(stats.completedRevenue)}
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              {t("From recorded sales.")}
            </p>
            <Link href="/admin/sales" className="mt-3 inline-flex text-xs font-semibold text-brand hover:underline">
              {t("View sales →")}
            </Link>
          </section>

          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-sand px-5 py-4">
              <h2 className="font-semibold text-ink">{t("Needs attention")}</h2>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-brand hover:underline"
              >
                {t("Manage →")}
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-ink-soft">
                {t("Everything is well stocked.")}
              </p>
            ) : (
              <ul className="divide-y divide-sand/70">
                {lowStock.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {product.name}
                      </p>
                      <p className="text-[0.68rem] text-ink-soft">
                        {t(product.active ? "Active" : "Archived")}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${
                        product.available <= 0
                          ? "bg-[#fbe7e4] text-[#a33b33]"
                          : "bg-accent-soft text-[#8a5a12]"
                      }`}
                    >
                      {product.available <= 0
                        ? t("Out of stock")
                        : t("{count} left", { count: product.available })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
