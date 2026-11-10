import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { BrandMark } from "@/components/brand-mark";
import { CustomerSignupForm } from "@/components/customer-signup-form";
import { getCurrentCustomerId } from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";

export const metadata = { title: "Create account" };

export default async function AccountSignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: nextParam } = await searchParams;
  const next = safeNextPath(nextParam, "/account");

  if (await getCurrentCustomerId()) redirect(next);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-2.5">
          <BrandMark className="h-11 w-11 shadow-sm" />
          <span className="text-lg font-bold tracking-tight text-ink">{store.name}</span>
        </Link>
        <div className="card p-6 sm:p-7">
          <h1 className="text-xl font-bold tracking-tight text-ink">Create account</h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Create an account to place orders and track your requests.
          </p>
          <div className="mt-5">
            <CustomerSignupForm next={next} />
          </div>
          <p className="mt-4 text-center text-sm text-ink-soft">
            Already have an account?{" "}
            <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
