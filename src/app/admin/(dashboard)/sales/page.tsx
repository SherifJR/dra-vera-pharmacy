import { listSales } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { customerWhatsappLink } from "@/lib/store";
import { getLocale, getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Successful sales") };
}

export default async function AdminSalesPage() {
  await requireAdmin();
  const t = await getT();
  const locale = await getLocale();
  const sales = await listSales(500);

  const total = sales.reduce((sum, sale) => sum + sale.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">{t("Successful sales")}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {t("Completed orders recorded here with customer details.")}
          </p>
        </div>
        <div className="rounded-2xl bg-brand-soft px-4 py-2 text-sm text-brand">
          {t("Total:")} <span className="font-bold">{formatPrice(total)}</span>
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-b border-sand bg-cream-soft">
              <tr>
                <th className="px-5 py-3">{t("Date")}</th>
                <th className="px-3 py-3">{t("Product")}</th>
                <th className="px-3 py-3">{t("Qty")}</th>
                <th className="px-3 py-3">{t("Unit")}</th>
                <th className="px-3 py-3">{t("Total")}</th>
                <th className="px-3 py-3">{t("Customer")}</th>
                <th className="px-3 py-3">{t("Phone")}</th>
                <th className="px-5 py-3">{t("Email")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/70">
              {sales.map((sale) => (
                <tr key={sale.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-ink-soft">{formatDate(sale.sold_at, locale)}</td>
                  <td className="px-3 py-3 font-medium text-ink">{sale.product_name}</td>
                  <td className="px-3 py-3 text-ink">{sale.quantity}</td>
                  <td className="px-3 py-3 text-ink">{formatPrice(sale.unit_price)}</td>
                  <td className="px-3 py-3 font-semibold text-ink">{formatPrice(sale.total)}</td>
                  <td className="px-3 py-3 text-ink">{sale.customer_name}</td>
                  <td className="px-3 py-3">{sale.customer_phone ? <a href={customerWhatsappLink(sale.customer_phone)} target="_blank" rel="noreferrer" className="text-brand hover:underline" title={t("Chat on WhatsApp")}
>{sale.customer_phone}</a> : "-"}</td>
                  <td className="px-5 py-3 text-ink-soft">{sale.customer_email || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
