import Link from "next/link";
import { store } from "@/lib/store";
import { getCurrentAdmin, getCurrentCustomerId } from "@/lib/session";
import { BrandMark } from "./brand-mark";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <BrandMark className="h-11 w-11 shadow-sm" />
      {!compact && (
        <span className="leading-tight">
          <span className="block text-[1.05rem] font-bold tracking-tight text-ink">
            {store.name}
          </span>
          <span className="block text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink-soft">
            Care essentials
          </span>
        </span>
      )}
    </span>
  );
}

export async function SiteHeader({ active }: { active?: "shop" | "cart" }) {
  const [customerId, admin] = await Promise.all([
    getCurrentCustomerId(),
    getCurrentAdmin(),
  ]);
  const signedIn = Boolean(customerId);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/80 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex h-[68px] w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium text-ink-soft sm:flex">
          <Link
            href="/"
            className={`rounded-full px-3 py-2 transition hover:bg-white hover:text-ink ${
              active === "shop" ? "text-brand" : ""
            }`}
          >
            Shop
          </Link>
          <Link
            href="/cart"
            className={`rounded-full px-3 py-2 transition hover:bg-white hover:text-ink ${
              active === "cart" ? "text-brand" : ""
            }`}
          >
            Cart
          </Link>
          {admin ? (
            <Link
              href="/admin"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              Admin panel
            </Link>
          ) : signedIn ? (
            <Link
              href="/account"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              My account
            </Link>
          ) : (
            <Link
              href="/account/signup"
              className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
            >
              Sign up
            </Link>
          )}
          <Link
            href="/#contact"
            className="rounded-full px-3 py-2 transition hover:bg-white hover:text-ink"
          >
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {admin ? (
            <Link href="/admin" className="btn btn-secondary hidden sm:inline-flex">
              Admin panel
            </Link>
          ) : signedIn ? (
            <Link href="/account" className="btn btn-secondary hidden sm:inline-flex">
              My account
            </Link>
          ) : (
            <Link href="/account/login" className="btn btn-secondary">
              Sign in
            </Link>
          )}
          <Link href="/cart" className="btn btn-primary">
            Cart
          </Link>
        </div>
      </div>
    </header>
  );
}
