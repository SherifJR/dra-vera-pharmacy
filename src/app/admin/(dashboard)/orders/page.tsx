import Link from "next/link";
import { listOrders } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { StatusBadge, TypeBadge } from "@/components/order-badges";
import { OrderActions } from "@/components/order-actions";
import { ProductImage } from "@/components/product-image";
import { customerWhatsappLink } from "@/lib/store";
import { getLocale, getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Orders & bookings") };
}

type OrdersProps = {
  searchParams: Promise<{ type?: string; status?: string }>;
};

function parseType(value?: string): "order" | "booking" | undefined {
  return value === "order" || value === "booking" ? value : undefined;
}

function parseStatus(
  value?: string,
): "pending" | "completed" | "cancelled" | undefined {
  return value === "pending" || value === "completed" || value === "cancelled"
    ? value
    : undefined;
}

export default async function AdminOrdersPage({ searchParams }: OrdersProps) {
  const sp = await searchParams;
  const t = await getT();
  const locale = await getLocale();
  const type = parseType(sp.type);
  const status = parseStatus(sp.status);
  const [orders, allOrders] = await Promise.all([
    listOrders({ type, status }),
    listOrders(),
  ]);
  const pendingCount = allOrders.filter((o) => o.status === "pending").length;

  const filterHref = (next: { type?: string; status?: string }) => {
    const params = new URLSearchParams();
    const nextType = next.type ?? (type ? type : undefined);
    const nextStatus = "status" in next ? next.status : status;
    if (nextType) params.set("type", nextType);
    if (nextStatus) params.set("status", nextStatus);
    const query = params.toString();
    return query ? `/admin/orders?${query}` : "/admin/orders";
  };

  const typeTabs = [
    { label: t("All requests"), value: undefined },
    { label: t("Orders"), value: "order" },
    { label: t("Bookings"), value: "booking" },
  ] as const;

  const statusTabs = [
    { label: t("Any status"), value: undefined },
    { label: t("Pending"), value: "pending" },
    { label: t("Completed"), value: "completed" },
    { label: t("Cancelled"), value: "cancelled" },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {t("Customer requests")}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {t("Orders & bookings")}
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {t("Confirm orders/complete bookings. Completing reduces stock and records sale.")}
          </p>
        </div>
        <div className="rounded-2xl border border-accent/30 bg-accent-soft/60 px-4 py-3 text-sm">
          <span className="font-bold text-[#8a5a12]">
            {t(
              pendingCount === 1
                ? "{count} pending request"
                : "{count} pending requests",
              { count: pendingCount },
            )}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {typeTabs.map((tab) => {
            const active = type === tab.value;
            return (
              <Link
                key={tab.label}
                href={filterHref({ type: tab.value, status })}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-sand bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => {
            const active = status === tab.value;
            return (
              <Link
                key={tab.label}
                href={filterHref({ type, status: tab.value })}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-sand bg-white text-ink-soft hover:border-ink/30 hover:text-ink"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      <section className="card overflow-hidden">
        {orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-semibold text-ink">{t("No requests match.")}</p>
            <p className="mt-1.5 text-sm text-ink-soft">
              {t("New customer requests will show up here instantly.")}
            </p>
            <Link href="/admin/orders" className="btn btn-secondary mt-5">
              {t("Clear filters")}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-sand bg-cream-soft text-[0.68rem] uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th className="px-5 py-3 font-semibold">{t("Customer")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Product")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Qty")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Total")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Type")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Status")}</th>
                  <th className="px-3 py-3 font-semibold">{t("Received")}</th>
                  <th className="px-5 py-3 text-right font-semibold">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/70">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-ink">
                        {order.customer_name}
                      </p>
                      <a
                        href={`tel:${order.customer_phone.replace(/\s/g, "")}`}
                        className="text-xs text-brand hover:underline"
                      >
                        {order.customer_phone}
                      </a>
                      {order.customer_email && (
                        <p className="text-[0.68rem] text-ink-soft">
                          {order.customer_email}
                        </p>
                      )}
                      {order.notes && (
                        <p className="mt-1 max-w-[200px] text-[0.68rem] italic leading-snug text-ink-soft">
                          “{order.notes}”
                        </p>
                      )}
                      <a
                        href={customerWhatsappLink(order.customer_phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex text-[0.68rem] font-semibold text-[#1f7a52] hover:underline"
                      >
                        {t("WhatsApp →")}
                      </a>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <ProductImage
                          src={order.product_image}
                          alt={order.product_name}
                          className="h-9 w-9 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate font-medium text-ink">
                            {order.product_name}
                          </p>
                          <p className="text-[0.68rem] text-ink-soft">
                            {t("{price} each", { price: formatPrice(order.product_price) })}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-ink">{order.quantity}</td>
                    <td className="whitespace-nowrap px-3 py-3 font-semibold text-ink">
                      {formatPrice(order.quantity * order.product_price)}
                    </td>
                    <td className="px-3 py-3">
                      <TypeBadge type={order.type} />
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={order.status} type={order.type} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[0.7rem] text-ink-soft">
                      {formatDate(order.created_at, locale)}
                    </td>
                    <td className="px-5 py-3">
                      {order.status === "pending" ? (
                        <OrderActions id={order.id} />
                      ) : (
                        <p className="text-right text-[0.7rem] text-ink-soft">
                          #{order.id}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
