import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { BrandMark } from "@/components/brand-mark";
import { CustomerLoginForm } from "@/components/customer-login-form";
import { LocaleToggle } from "@/components/locale-toggle";
import { getCurrentAdmin, getCurrentCustomerId } from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Sign in") };
}

export default async function AccountLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next: nextParam, error } = await searchParams;
  const t = await getT();
  const next = safeNextPath(nextParam, "/account");

  if (await getCurrentAdmin()) redirect("/admin");
  if (await getCurrentCustomerId()) redirect(next);

  const href = `/api/auth/google?next=${encodeURIComponent(next)}`;

  const errors: Record<string, string> = {
    google_not_configured: t("Google sign-in is not configured yet."),
    google_cancelled: t("Sign-in was cancelled."),
    oauth_failed: t("Google sign-in failed. Please try again."),
    email_unverified: t("Your Google email is not verified."),
    admin_use_staff: t(
      "Admin accounts must sign in with the admin username and password.",
    ),
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-11 w-11 shadow-sm" />
            <span className="text-lg font-bold tracking-tight text-ink">{store.name}</span>
          </Link>
          <LocaleToggle />
        </div>
        <div className="card p-6 sm:p-7">
          <h1 className="text-xl font-bold tracking-tight text-ink">{t("Sign in")}</h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {t("Sign in with your email to place orders and track your requests.")}
          </p>
          {error && (
            <p className="mt-4 rounded-xl bg-[#fbeeed] px-3 py-2 text-sm text-[#a33b33]">{errors[error] || t("Sign-in failed.")}</p>
          )}
          <div className="mt-5">
            <CustomerLoginForm next={next} />
          </div>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-soft">
            <span className="h-px flex-1 bg-sand" />
            {t("or")}
            <span className="h-px flex-1 bg-sand" />
          </div>
          <a href={href} className="btn btn-secondary w-full">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19Z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
              />
            </svg>
            {t("Continue with Google")}
          </a>
          <p className="mt-4 text-center text-sm text-ink-soft">
            {t("First time here?")}{" "}
            <Link href={`/account/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-brand hover:underline">
              {t("Create an account")}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
