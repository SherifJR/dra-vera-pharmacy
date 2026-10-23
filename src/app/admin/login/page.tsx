import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getCurrentAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = { title: "Staff sign in" };

export default async function AdminLoginPage() {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-soft" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-accent-soft/70" />
      <div className="relative">
        <LoginForm />
      </div>
    </main>
  );
}
