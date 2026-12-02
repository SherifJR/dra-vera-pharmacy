"use client";

import Link from "next/link";
import {
  deleteProductAction,
  toggleProductAction,
} from "@/app/actions/products";
import { useLocale } from "@/components/locale-provider";

export function ProductRowActions({
  id,
  active,
}: {
  id: number;
  active: boolean;
}) {
  const { t } = useLocale();
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Link
        href={`/admin/products/${id}`}
        className="rounded-full border border-sand bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
      >
        {t("Edit")}
      </Link>

      <form action={toggleProductAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="active" value={active ? "0" : "1"} />
        <button
          type="submit"
          className="rounded-full border border-sand bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-ink-soft transition hover:border-brand/40 hover:text-brand"
        >
          {t(active ? "Hide" : "Show")}
        </button>
      </form>

      <form
        action={deleteProductAction}
        onSubmit={(event) => {
          const ok = window.confirm(
            t("Delete this product? If it has past orders it will be archived so the history is kept."),
          );
          if (!ok) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="rounded-full border border-[#e7c4c1] bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-[#a33b33] transition hover:bg-[#fbeeed]"
        >
          {t("Delete")}
        </button>
      </form>
    </div>
  );
}
