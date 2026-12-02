import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireCustomer } from "@/lib/session";
import { getCustomer } from "@/lib/data";
import { CompleteProfileForm } from "@/components/complete-profile-form";
import { getT } from "@/lib/i18n-server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t("Complete your profile") };
}

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const userId = await requireCustomer("/account/complete");
  const t = await getT();
  const customer = await getCustomer(userId);
  const { next = "/account" } = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
          <div className="card p-6">
            <h1 className="text-xl font-bold text-ink">{t("Complete your details")}</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {t("Add your phone number so we can contact you about orders/bookings.")}
            </p>
            <div className="mt-5">
              <CompleteProfileForm
                name={customer?.name || ""}
                next={next.startsWith("/") ? next : "/account"}
              />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
