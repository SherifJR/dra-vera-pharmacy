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
          <a href={href} className="btn btn-secondary w-full">{t("Continue with Google")}</a>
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
