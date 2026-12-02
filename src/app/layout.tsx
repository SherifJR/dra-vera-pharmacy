import type { Metadata } from "next";
import "./globals.css";
import { store } from "@/lib/store";
import { getLocale, getT } from "@/lib/i18n-server";
import { LocaleProvider } from "@/components/locale-provider";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: {
      default: `${store.name} — ${t("Everyday care, thoughtfully stocked.")}`,
      template: `%s · ${store.name}`,
    },
    description: t(
      "Shop soaps, bottles, skincare and everyday wellness essentials. Order in stock products or book an item that is sold out.",
    ),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col">
        <LocaleProvider locale={locale}>
          {children}
          <WhatsAppFloat />
          <LocaleSwitcher />
        </LocaleProvider>
      </body>
    </html>
  );
}
