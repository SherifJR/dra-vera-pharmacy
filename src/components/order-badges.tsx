import type { OrderRow } from "@/lib/db";
import { getT } from "@/lib/i18n-server";

export async function StatusBadge({
  status,
  type,
}: {
  status: OrderRow["status"];
  type?: OrderRow["type"];
}) {
  const t = await getT();
  const config = {
    pending:
      type === "booking"
        ? { label: t("Awaiting stock"), className: "bg-[#efe6f7] text-[#6d4b8f]" }
        : { label: t("New · pending"), className: "bg-accent-soft text-[#8a5a12]" },
    completed: { label: t("Completed"), className: "bg-[#e4f2e9] text-[#1c6b4a]" },
    cancelled: { label: t("Cancelled"), className: "bg-[#f0eee9] text-[#6b6b62]" },
  } as const;

  const { label, className } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}

export async function TypeBadge({ type }: { type: OrderRow["type"] }) {
  const t = await getT();
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.1em] ${
        type === "booking"
          ? "bg-[#efe6f7] text-[#6d4b8f]"
          : "bg-brand-soft text-brand"
      }`}
    >
      {t(type === "booking" ? "Booking" : "Order")}
    </span>
  );
}
