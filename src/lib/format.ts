export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "EGP";

export function formatPrice(value: number): string {
  const hasCents = !Number.isInteger(value);
  return `${CURRENCY} ${value.toLocaleString("en-US", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value: string, locale: string = "en"): string {
  const iso = value.includes("T") ? value : `${value.replace(" ", "T")}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function stockLabel(
  available: number,
  t: (text: string, vars?: Record<string, string | number>) => string = (text) => text,
): {
  label: string;
  tone: "green" | "amber" | "red";
} {
  if (available <= 0) return { label: t("Out of stock"), tone: "red" };
  if (available <= 5) {
    return { label: t("{count} left in stock", { count: available }), tone: "amber" };
  }
  return { label: t("In stock"), tone: "green" };
}
