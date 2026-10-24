import Link from "next/link";
import { store } from "@/lib/store";
import { BrandMark } from "@/components/brand-mark";

export const metadata = { title: "Sign in" };

export default async function AccountLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next = "/account", error } = await searchParams;
  const href = `/api/auth/google?next=${encodeURIComponent(next.startsWith("/") ? next : "/account")}`;

  const errors: Record<string, string> = {
    google_not_configured: "Google sign-in is not configured yet.",
    google_cancelled: "Sign-in was cancelled.",
    oauth_failed: "Google sign-in failed. Please try again.",
    email_unverified: "Your Google email is not verified.",
    admin_use_staff: "Use the staff sign-in page for the admin account.",
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-2.5">
          <BrandMark className="h-11 w-11 shadow-sm" />
          <span className="text-lg font-bold tracking-tight text-ink">{store.name}</span>
        </Link>
        <div className="card p-6 sm:p-7">
          <h1 className="text-xl font-bold tracking-tight text-ink">Customer sign in</h1>
          <p className="mt-1.5 text-sm text-ink-soft">Sign in with Google to place orders and track requests.</p>
          {error && (
            <p className="mt-4 rounded-xl bg-[#fbeeed] px-3 py-2 text-sm text-[#a33b33]">{errors[error] || "Sign-in failed."}</p>
          )}
          <a href={href} className="btn btn-primary mt-5 w-full">Continue with Google</a>
        </div>
        <p className="mt-4 text-center text-xs text-ink-soft">
          <Link href="/admin/login" className="hover:text-brand">Staff sign in</Link>
        </p>
      </div>
    </main>
  );
}
