"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/locale-provider";

export type MobileNavItem = {
  href: string;
  label: string;
  highlight?: boolean;
};

export function MobileNav({ items }: { items: MobileNavItem[] }) {
  const { t } = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={t(open ? "Close menu" : "Open menu")}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand bg-white text-ink-soft transition hover:border-brand/40 hover:text-brand"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[68px] z-40 cursor-default bg-ink/10"
          />
          <nav
            id="mobile-nav"
            className="absolute end-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-sand bg-white p-1.5 shadow-xl"
          >
            {items.map((item) => {
              const [base] = item.href.split("#");
              const active =
                !item.href.includes("#") &&
                (base === "/" ? pathname === "/" : pathname.startsWith(base));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-ink-soft hover:bg-cream hover:text-ink"
                  } ${item.highlight ? "font-semibold text-brand" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}
