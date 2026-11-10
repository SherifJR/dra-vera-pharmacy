"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { checkoutAction, type CheckoutState } from "@/app/actions/orders";

const initialState: CheckoutState = { status: "idle" };

export function DirectOrderForm({
  productId,
  available,
}: {
  productId: number;
  available: number;
}) {
  const [quantity, setQuantity] = useState(1);
  const [state, formAction, pending] = useActionState(
    checkoutAction,
    initialState,
  );

  if (state.status === "success") {
    const result = state.results[0];
    return (
      <div className="rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 text-sm text-ink">
        <p className="font-semibold">Request sent</p>
        <p className="mt-1 text-ink-soft">
          {result.ordered > 0
            ? `${result.ordered} ordered`
            : `${result.booked} booked`}
          . We will contact you by phone to confirm.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/account" className="btn btn-primary">
            My account
          </Link>
          <Link href="/" className="btn btn-secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input
        type="hidden"
        name="items"
        value={JSON.stringify([{ productId, quantity }])}
      />
      <div>
        <label htmlFor={`qty-${productId}`} className="label">
          Quantity
        </label>
        <input
          id={`qty-${productId}`}
          type="number"
          min={1}
          max={50}
          value={quantity}
          onChange={(event) => {
            const value = Math.min(
              50,
              Math.max(1, Number(event.target.value) || 1),
            );
            setQuantity(value);
          }}
          className="field w-28"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`name-${productId}`} className="label">
            Full name
          </label>
          <input
            id={`name-${productId}`}
            name="name"
            type="text"
            autoComplete="name"
            className="field"
          />
        </div>
        <div>
          <label htmlFor={`phone-${productId}`} className="label">
            Phone number
          </label>
          <input
            id={`phone-${productId}`}
            name="phone"
            type="tel"
            autoComplete="tel"
            className="field"
          />
        </div>
      </div>
      <p className="-mt-1 text-[0.7rem] text-ink-soft">
        Leave these blank to use your saved account details.
      </p>
      <div>
        <label htmlFor={`notes-${productId}`} className="label">
          Notes (optional)
        </label>
        <textarea
          id={`notes-${productId}`}
          name="notes"
          rows={2}
          maxLength={500}
          className="field resize-y"
        />
      </div>

      {state.status === "error" && (
        <p className="rounded-xl bg-[#fbeeed] px-3 py-2 text-sm text-[#a33b33]">
          {state.error}
        </p>
      )}
      {state.status === "error" && state.requiresSignIn ? (
        <Link
          href={`/account/login?next=${encodeURIComponent(`/products/${productId}`)}`}
          className="btn btn-primary w-full py-3"
        >
          Sign in to order
        </Link>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Sending…"
            : available > 0
              ? "Order now"
              : "Book now"}
        </button>
      )}
      <p className="text-[0.7rem] text-ink-soft">
        {available > 0
          ? `${available} available. Your order will be reserved for you.`
          : "This item is out of stock. Your request will be saved as a booking."}
      </p>
    </form>
  );
}
