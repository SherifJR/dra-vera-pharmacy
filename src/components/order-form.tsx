"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createOrderAction, type OrderFormState } from "@/app/actions/orders";
import { formatPrice } from "@/lib/format";
import { whatsappLink } from "@/lib/store";

const initialState: OrderFormState = { status: "idle" };

export function OrderForm({
  productId,
  price,
  available,
  mode,
}: {
  productId: number;
  price: number;
  available: number;
  mode: "order" | "booking";
}) {
  const [state, formAction, pending] = useActionState(
    createOrderAction,
    initialState,
  );

  const isBooking = mode === "booking";

  if (state.status === "success") {
    const message =
      state.orderType === "booking"
        ? `Hello! I booked "${state.productName}" (booking #${state.orderId}, qty ${state.quantity}). Please let me know when it is available.`
        : `Hello! I placed order #${state.orderId} for "${state.productName}" (qty ${state.quantity}).`;

    return (
      <div className="rounded-[1.35rem] border border-brand/25 bg-brand-soft/60 p-6">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="m5 12.5 4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <h3 className="mt-4 text-lg font-bold text-ink">
          {state.orderType === "booking"
            ? "Booking request received"
            : "Order request received"}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {state.orderType === "booking"
            ? `We saved your request for ${state.quantity} × ${state.productName}. We will contact you as soon as it is back in stock.`
            : `We received your request for ${state.quantity} × ${state.productName}. The pharmacist will call you to confirm delivery or pickup.`}
        </p>
        <p className="mt-3 text-sm font-semibold text-brand">
          Reference #{state.orderId}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a
            href={whatsappLink(message)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
          >
            Confirm on WhatsApp
          </a>
          <Link href="/#products" className="btn btn-secondary">
            Keep browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-5 sm:p-6">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="type" value={mode} />

      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-ink">
            {isBooking ? "Book this product" : "Order this product"}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            {isBooking
              ? "It is sold out right now. Leave your details and we will reserve it for you when it arrives."
              : "Pay cash on delivery or pick it up in store. The pharmacist will call to confirm."}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-cream px-3 py-1 text-sm font-bold text-ink">
          {formatPrice(price)}
        </span>
      </div>

      {isBooking && (
        <div className="mt-4 rounded-xl border border-accent/30 bg-accent-soft/60 px-3.5 py-3 text-xs leading-relaxed text-[#7a5010]">
          Booking is free and does not charge you. It only tells the pharmacist
          to keep one aside for you.
        </div>
      )}

      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor="quantity" className="label">
            Quantity
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={isBooking ? 50 : Math.max(1, available)}
            defaultValue={1}
            required
            className="field"
          />
          <p className="mt-1.5 text-[0.7rem] text-ink-soft">
            {isBooking
              ? "Up to 50 per booking request."
              : `Only ${available} available at the moment.`}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="customerName" className="label">
              Full name
            </label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              autoComplete="name"
              required
              maxLength={80}
              placeholder="Your name"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="customerPhone" className="label">
              Phone number
            </label>
            <input
              id="customerPhone"
              name="customerPhone"
              type="tel"
              autoComplete="tel"
              required
              maxLength={20}
              placeholder="+20 100 123 4567"
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="customerEmail" className="label">
            Email <span className="font-normal">(optional)</span>
          </label>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            autoComplete="email"
            maxLength={120}
            placeholder="you@example.com"
            className="field"
          />
        </div>

        <div>
          <label htmlFor="address" className="label">
            Delivery address <span className="font-normal">(optional)</span>
          </label>
          <input
            id="address"
            name="address"
            type="text"
            autoComplete="street-address"
            maxLength={300}
            placeholder="Street, building, area"
            className="field"
          />
        </div>

        <div>
          <label htmlFor="notes" className="label">
            Notes <span className="font-normal">(optional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={500}
            placeholder="Anything the pharmacist should know?"
            className="field resize-y"
          />
        </div>
      </div>

      {state.status === "error" && (
        <p className="mt-4 rounded-xl border border-[#e7c4c1] bg-[#fbeeed] px-3.5 py-2.5 text-sm text-[#a33b33]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary mt-5 w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? "Sending…"
          : isBooking
            ? "Send booking request"
            : "Send order request"}
      </button>
      <p className="mt-3 text-center text-[0.7rem] leading-relaxed text-ink-soft">
        By sending a request you agree to be contacted about this{" "}
        {isBooking ? "booking" : "order"}.
      </p>
    </form>
  );
}
