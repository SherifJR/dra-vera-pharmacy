import Link from "next/link";
import { store } from "@/lib/store";
import { getCurrentAdmin, getCurrentCustomerId } from "@/lib/session";
import { getT } from "@/lib/i18n-server";
import { BrandMark } from "./brand-mark";
import { LocaleToggle } from "./locale-toggle";
import { MobileNav, type MobileNavItem } from "./mobile-nav";

export async function Logo({ compact = false }: { compact?: boolean }) {
  const t = await getT();
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className="h-11 w-11 shadow-sm" />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[1.05rem] font-bold tracking-tight text-ink">
            {store.name}
          </span>
          <span className="hidden text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink-soft sm:block">
            {t("Care essentials")}
          </span>
        </span>
      )}
    </span>
  );
}

export async function SiteHeader({ active }: { active?: "shop" | "cart" }) {
  const t = await getT();
  const [customerId, admin] = await Promise.all([
    getCurrentCustomerId(),
    getCurrentAdmin(),
  ]);
  const signedIn = Boolean(customerId);

  const mobileItems: MobileNavItem[] = [
    { href: "/", label: t("Shop") },
    { href: "/cart", label: t("Cart") },
    admin
      ? { href: "/admin", label: t("Admin panel") }
      : signedIn
        ? { href: "/account", label: t("My account") }
        : { href: "/account/login", label: t("Sign in") },
    { href: "/#contact", label: t("Contact") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium text-ink-soft md:flex">
          <Link
            href="/"
            className={`rounded-full px-3 py-2 transition hover:bg-white hover:text-ink ${
              active === "shop" ? "text-brand" : ""
            }`}
          >
            {t("Shop")}
          </Link>
          <Link
            href="/cart"
            className={`rounded-full px-3 py-2 transition hover:bg-white hover:text-ink ${
              active === "cart" ? "text-brand" : ""
            }`}
          >
            {t("Cart")}
          </Link>
          {admin ? (
            <Link
              href="/admin"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              {t("Admin panel")}
            </Link>
          ) : signedIn ? (
            <Link
              href="/account"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              {t("My account")}
            </Link>
          ) : (
            <Link
              href="/account/signup"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              {t("Sign up")}
            </Link>
          )}
          <Link
            href="/#contact"
            className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
          >
            {t("Contact")}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <LocaleToggle />
          {admin ? (
            <Link href="/admin" className="btn btn-secondary hidden lg:inline-flex">
              {t("Admin panel")}
            </Link>
          ) : signedIn ? (
            <Link href="/account" className="btn btn-secondary hidden lg:inline-flex">
              {t("My account")}
            </Link>
          ) : (
            <Link
              href="/account/login"
              className="btn btn-secondary hidden lg:inline-flex"
            >
              {t("Sign in")}
            </Link>
          )}
          <Link href="/cart" className="btn btn-primary">
            {t("Cart")}
          </Link>
          <MobileNav items={mobileItems} />
        </div>
      </div>
    </header>
  );
}
