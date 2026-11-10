"use client";

import { cancelMyOrderAction } from "@/app/actions/orders";

export function CancelOrderButton({ id }: { id: number }) {
  return (
    <form
      action={cancelMyOrderAction}
      onSubmit={(event) => {
        const ok = window.confirm("Cancel this request?");
        if (!ok) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-[#e7c4c1] px-3 py-1 text-xs font-semibold text-[#a33b33] transition hover:bg-[#fbeeed]">
        Cancel
      </button>
    </form>
  );
}
