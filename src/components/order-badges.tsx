import type { OrderRow } from "@/lib/db";

export function StatusBadge({
  status,
  type,
}: {
  status: OrderRow["status"];
  type?: OrderRow["type"];
}) {
  const config = {
    pending:
      type === "booking"
        ? { label: "Awaiting stock", className: "bg-[#efe6f7] text-[#6d4b8f]" }
        : { label: "New · pending", className: "bg-accent-soft text-[#8a5a12]" },
    completed: { label: "Completed", className: "bg-[#e4f2e9] text-[#1c6b4a]" },
    cancelled: { label: "Cancelled", className: "bg-[#f0eee9] text-[#6b6b62]" },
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

export function TypeBadge({ type }: { type: OrderRow["type"] }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-[0.1em] ${
        type === "booking"
          ? "bg-[#efe6f7] text-[#6d4b8f]"
          : "bg-brand-soft text-brand"
      }`}
    >
      {type === "booking" ? "Booking" : "Order"}
    </span>
  );
}
