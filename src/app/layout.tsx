import type { Metadata } from "next";
import "./globals.css";
import { store } from "@/lib/store";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export const metadata: Metadata = {
  title: {
    default: `${store.name} — ${store.tagline}`,
    template: `%s · ${store.name}`,
  },
  description:
    "Shop soaps, bottles, skincare and everyday wellness essentials. Order in stock products or book an item that is sold out.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {children}
        <WhatsAppFloat />
      </body>
    </html>
  );
}
