import Link from "next/link";
import { getT } from "@/lib/i18n-server";

function pageWindow(page: number, totalPages: number): number[] {
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  const adjustedStart = Math.max(1, end - 4);
  const pages: number[] = [];
  for (let value = adjustedStart; value <= end; value += 1) pages.push(value);
  return pages;
}

export async function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  const t = await getT();
  if (totalPages <= 1) return null;

  const pages = pageWindow(page, totalPages);
  const linkClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-full border border-sand bg-white px-3 text-sm font-medium text-ink-soft transition hover:border-brand/40 hover:text-brand";
  const currentClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-brand px-3 text-sm font-semibold text-white";
  const disabledClass =
    "inline-flex h-9 items-center justify-center rounded-full border border-sand/60 px-3 text-sm text-ink-soft/50";

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5" aria-label={t("Pagination")}>
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}>
          ← {t("Previous")}
        </Link>
      ) : (
        <span className={disabledClass}>← {t("Previous")}</span>
      )}

      {pages[0] > 1 && <span className="px-1 text-ink-soft">…</span>}
      {pages.map((value) =>
        value === page ? (
          <span key={value} className={currentClass} aria-current="page">
            {value}
          </span>
        ) : (
          <Link
            key={value}
            href={hrefFor(value)}
            className={linkClass}
            aria-label={t("Go to page {page}", { page: value })}
          >
            {value}
          </Link>
        ),
      )}
      {pages[pages.length - 1] < totalPages && (
        <span className="px-1 text-ink-soft">…</span>
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>
          {t("Next")} →
        </Link>
      ) : (
        <span className={disabledClass}>{t("Next")} →</span>
      )}

      <span className="ms-2 text-xs text-ink-soft">
        {t("Page {page} of {totalPages}", { page, totalPages })}
      </span>
    </nav>
  );
}
