"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocaleAction } from "@/app/actions/locale";
import { useLocale } from "@/components/locale-provider";

export function LocaleSwitcher() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const isAdmin = pathname.startsWith("/admin");

  const change = (next: "en" | "ar") => {
    if (next === locale || pending) return;
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  return (
    <div
      className={`fixed z-50 flex items-center gap-0.5 rounded-full border border-sand bg-white/95 p-1 text-xs font-semibold shadow-lg backdrop-blur ${
        isAdmin ? "bottom-5 right-5" : "bottom-5 left-5"
      }`}
    >
      <button
        type="button"
        onClick={() => change("en")}
        disabled={pending}
        aria-pressed={locale === "en"}
        className={`rounded-full px-2.5 py-1 transition ${
          locale === "en" ? "bg-brand text-white" : "text-ink-soft hover:text-brand"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => change("ar")}
        disabled={pending}
        aria-pressed={locale === "ar"}
        className={`rounded-full px-2.5 py-1 transition ${
          locale === "ar" ? "bg-brand text-white" : "text-ink-soft hover:text-brand"
        }`}
      >
        عربي
      </button>
    </div>
  );
}
