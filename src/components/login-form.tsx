"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/actions/auth";
import { store } from "@/lib/store";
import { BrandMark } from "./brand-mark";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="w-full max-w-sm">
      <Link href="/" className="mb-8 flex items-center gap-2.5">
        <BrandMark className="h-11 w-11 shadow-sm" />
        <span className="text-lg font-bold tracking-tight text-ink">
          {store.name}
        </span>
      </Link>

      <div className="card p-6 sm:p-7">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          Staff sign in
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Manage products, stock, orders, bookings, customers and sales.
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              autoFocus
              className="field"
              placeholder="admin@gmail.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field"
              placeholder="••••••••"
            />
          </div>

          {state.error && (
            <p className="rounded-xl border border-[#e7c4c1] bg-[#fbeeed] px-3.5 py-2.5 text-sm text-[#a33b33]">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary w-full py-3 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-xs text-ink-soft">
        <Link href="/" className="hover:text-brand">
          ← Back to the shop
        </Link>
      </p>
    </div>
  );
}
