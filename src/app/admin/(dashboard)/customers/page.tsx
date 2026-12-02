import { listCustomers } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { customerWhatsappLink } from "@/lib/store";
import { getLocale, getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Customers") };
}

export default async function AdminCustomersPage() {
  await requireAdmin();
  const t = await getT();
  const locale = await getLocale();
  const customers = await listCustomers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t("Customers")}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {t("Customers with orders/bookings and contact details.")}
        </p>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-sand bg-cream-soft">
              <tr>
                <th className="px-5 py-3">{t("Customer")}</th>
                <th className="px-3 py-3">{t("Phone")}</th>
                <th className="px-3 py-3">{t("Email")}</th>
                <th className="px-3 py-3">{t("Requests")}</th>
                <th className="px-3 py-3">{t("Completed")}</th>
                <th className="px-3 py-3">{t("Total spent")}</th>
                <th className="px-5 py-3">{t("Last request")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-5 py-3 font-medium text-ink">{customer.name || "-"}</td>
                  <td className="px-3 py-3">
                    {customer.phone ? (
                      <a
                        href={customerWhatsappLink(customer.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand hover:underline"
                        title={t("Chat on WhatsApp")}
                      >
                        {customer.phone}
                      </a>
                    ) : "-"}
                  </td>
                  <td className="px-3 py-3 text-ink-soft">{customer.email || "-"}</td>
                  <td className="px-3 py-3 text-ink">{customer.orders_count}</td>
                  <td className="px-3 py-3 text-ink">{customer.completed_count}</td>
                  <td className="px-3 py-3 font-semibold text-ink">{formatPrice(customer.total_spent)}</td>
                  <td className="px-5 py-3 text-ink-soft">{customer.last_request_at ? formatDate(customer.last_request_at, locale) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
