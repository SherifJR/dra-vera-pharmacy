import Link from "next/link";
import { store, whatsappLink } from "@/lib/store";
import { Logo } from "./site-header";
import { getT } from "@/lib/i18n-server";

export async function SiteFooter() {
  const t = await getT();
  return (
    <footer id="contact" className="mt-20 border-t border-sand bg-cream-soft">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
            {t(store.tagline)} {t("Order what is in stock, or book an item and we will message you the moment it is back.")}
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
            {t("Contact")}
          </p>
          <p className="text-ink-soft">{store.phone}</p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-soft">
            {t("Quick links")}
          </p>
          <ul className="space-y-2 text-ink-soft">
            <li>
              <Link href="/" className="hover:text-brand">
                {t("Shop products")}
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-brand">
                {t("Cart")}
              </Link>
            </li>
            <li>
              <a
                  href={whatsappLink(t("Hello! I would like to ask about a product."))}

                target="_blank"
                rel="noreferrer"
                className="hover:text-brand"
              >
                {t("WhatsApp")}
              </a>
            </li>
            <li>
              <Link href="/account/login" className="hover:text-brand">
                {t("Sign in")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {store.name}. {t("All rights reserved.")}
          </p>
        </div>
      </div>
    </footer>
  );
}
