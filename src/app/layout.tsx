import type { Metadata } from "next";
import { Figtree, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { store } from "@/lib/store";
import { getLocale, getT } from "@/lib/i18n-server";
import { LocaleProvider } from "@/components/locale-provider";
import { WhatsAppFloat } from "@/components/whatsapp-float";

const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-figtree",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  display: "swap",
  variable: "--font-arabic",
});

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
      className={`h-full antialiased ${figtree.variable} ${notoArabic.variable}`}
    >
      <body className="flex min-h-full flex-col">
        <LocaleProvider locale={locale}>
          {children}
          <WhatsAppFloat />
        </LocaleProvider>
      </body>
    </html>
  );
}
