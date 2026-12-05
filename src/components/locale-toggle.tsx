"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocaleAction } from "@/app/actions/locale";
import { useLocale } from "@/components/locale-provider";

export function LocaleToggle({
  full = false,
  className = "",
}: {
  full?: boolean;
  className?: string;
}) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === "en" ? "ar" : "en";
  const label = next === "ar" ? "العربية" : "English";

  const change = () => {
    if (pending) return;
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={change}
      disabled={pending}
      aria-label={t("Switch language")}
      title={t("Switch language")}
      className={
        full
          ? `flex w-full items-center justify-between rounded-xl border border-sand bg-white px-3 py-2 text-sm text-ink-soft transition hover:border-brand/40 hover:text-brand disabled:opacity-60 ${className}`
          : `inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-2 text-xs font-semibold text-brand shadow-sm transition hover:bg-brand hover:text-white disabled:opacity-60 ${className}`
      }
    >
      <span className="flex items-center gap-2">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={full ? "" : "hidden md:block"}
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M3 12h18M12 3c2.4 2.4 3.6 5.4 3.6 9s-1.2 6.6-3.6 9c-2.4-2.4-3.6-5.4-3.6-9S9.6 5.4 12 3Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        {full && <span>{t("Language")}</span>}
      </span>
      {full ? (
        <span className="font-semibold text-brand">{label}</span>
      ) : (
        <>
          <span className="hidden font-semibold md:inline">{label}</span>
          <span className="font-semibold md:hidden">
            {next === "ar" ? "AR" : "EN"}
          </span>
        </>
      )}
    </button>
  );
}
