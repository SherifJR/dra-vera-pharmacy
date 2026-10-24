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

export function telLink(): string {
  return `tel:${store.phone.replace(/\s/g, "")}`;
}
