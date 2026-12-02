export const store = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "DRA VERA",
  tagline: "Everyday care, thoughtfully stocked.",
  phone: process.env.NEXT_PUBLIC_PHONE || "01019775802",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "201019775802",
};

export function whatsappLink(message?: string): string {
  const digits = store.whatsapp.replace(/[^0-9]/g, "");
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function customerWhatsappLink(phone: string, message?: string): string {
  const raw = phone.replace(/[^0-9]/g, "");
  const countryCode = store.whatsapp.replace(/[^0-9]/g, "").slice(0, 2);
  let digits = raw;

  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `${countryCode}${digits.slice(1)}`;

  if (!digits) return whatsappLink(message);

  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${query}`;
}

export function telLink(): string {
  return `tel:${store.phone.replace(/\s/g, "")}`;
}
