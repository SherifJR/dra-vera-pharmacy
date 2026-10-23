import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
            404
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">
            We could not find that page
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
            The product may have been removed or the link is wrong. Head back to
            the shelf to see what is available.
          </p>
          <Link href="/" className="btn btn-primary mt-6 px-6 py-3">
            Back to the shop
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
