"use client";

import { updateOrderStatusAction } from "@/app/actions/orders";
import { useLocale } from "@/components/locale-provider";

export function OrderActions({ id }: { id: number }) {
  const { t } = useLocale();
  return (
    <div className="flex items-center justify-end gap-1.5">
      <form action={updateOrderStatusAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="completed" />
        <button
          type="submit"
          className="rounded-full bg-brand px-3 py-1.5 text-[0.7rem] font-semibold text-white transition hover:bg-brand-dark"
        >
          {t("Complete")}
        </button>
      </form>

      <form
        action={updateOrderStatusAction}
        onSubmit={(event) => {
          const ok = window.confirm(t("Cancel this request?"));
          if (!ok) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="status" value="cancelled" />
        <button
          type="submit"
          className="rounded-full border border-[#e7c4c1] bg-white px-3 py-1.5 text-[0.7rem] font-semibold text-[#a33b33] transition hover:bg-[#fbeeed]"
        >
          {t("Cancel")}
        </button>
      </form>
    </div>
  );
}
