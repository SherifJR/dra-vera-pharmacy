import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { AdminNav } from "@/components/admin-nav";
import { BrandMark } from "@/components/brand-mark";
import { LocaleToggle } from "@/components/locale-toggle";
import { requireAdmin } from "@/lib/session";
import { store } from "@/lib/store";
import { getT } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Admin") };
}

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const t = await getT();

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sand bg-cream-soft p-5 lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5">
          <BrandMark className="h-10 w-10" />
          <span className="leading-tight">
            <span className="block text-sm font-bold text-ink">{store.name}</span>
            <span className="block text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink-soft">
              {t("Staff panel")}
            </span>
          </span>
        </Link>

        <AdminNav />

        <div className="mt-auto space-y-3 border-t border-sand pt-4">
          <div className="rounded-xl bg-white px-3 py-2.5">
            <p className="text-[0.65rem] uppercase tracking-[0.14em] text-ink-soft">
              {t("Signed in as")}
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-ink">
              {admin.username}
            </p>
          </div>
          <LocaleToggle full />
          <Link
            href="/"
            className="block rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:bg-white hover:text-ink"
          >
            {t("View storefront ↗")}
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-[#a33b33] transition hover:bg-[#fbeeed]"
            >
                {t("Sign out")}

            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-sand bg-cream/90 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link href="/admin" className="flex items-center gap-2">
              <BrandMark className="h-8 w-8" />
              <span className="text-sm font-bold text-ink">{store.name}</span>
            </Link>
            <div className="flex items-center gap-2">
              <LocaleToggle />
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-full border border-sand bg-white px-3 py-1.5 text-xs font-semibold text-[#a33b33]"
                >
                  {t("Sign out")}
                </button>
              </form>
            </div>
          </div>
          <div className="mt-3">
            <AdminNav mobile />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
