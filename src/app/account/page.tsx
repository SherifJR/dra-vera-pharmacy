import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireCustomer } from "@/lib/session";
import { getCustomer, listOrders } from "@/lib/data";
import { customerLogoutAction } from "@/app/actions/auth";
import { CancelOrderButton } from "@/components/cancel-order-button";
import { formatDate, formatPrice } from "@/lib/format";
import { getLocale, getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("My account") };
}

export default async function AccountPage() {
  const userId = await requireCustomer("/account");
  const t = await getT();
  const locale = await getLocale();
  const [customer, orders] = await Promise.all([getCustomer(userId), listOrders({ userId, limit: 50 })]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-ink">{t("My account")}</h1>
              <p className="mt-1 text-sm text-ink-soft">{customer?.name} {customer?.phone ? `· ${customer.phone}` : ""}</p>
            </div>
            <form action={customerLogoutAction}>
              <button className="btn btn-secondary">{t("Sign out")}</button>
            </form>
          </div>
          <section className="card mt-6 overflow-hidden">
            <div className="border-b border-sand px-5 py-4">
              <h2 className="font-semibold text-ink">{t("My requests")}</h2>
            </div>
            {orders.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-ink-soft">{t("No requests yet.")}</p>
            ) : (
              <div className="divide-y divide-sand/70">
                {orders.map((order) => (
                  <div key={order.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-ink">{order.quantity} × {order.product_name}</p>
                      <p className="text-xs text-ink-soft">{t(order.type === "booking" ? "Booking" : "Order")} · {t(order.status === "pending" ? "Pending" : order.status === "completed" ? "Completed" : "Cancelled")} · {formatDate(order.created_at, locale)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-semibold text-ink">{formatPrice(order.quantity * order.product_price)}</p>
                      {order.status === "pending" && (
                        <CancelOrderButton id={order.id} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          <p className="mt-4 text-sm"><Link href="/cart" className="text-brand hover:underline">{t("Go to cart")}</Link></p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
