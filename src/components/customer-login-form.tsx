"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/actions/auth";
import { useLocale } from "@/components/locale-provider";

const initialState: LoginState = {};

export function CustomerLoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const { t } = useLocale();

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="identifier" className="label">
          {t("Email or username")}
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          required
          autoFocus
          className="field"
        />
      </div>
      <div>
        <label htmlFor="password" className="label">
          {t("Password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field"
        />
        <div className="mt-2 text-right">
          <Link
            href={`/account/forgot-password?next=${encodeURIComponent(next)}`}
            className="text-xs font-semibold text-brand hover:underline"
          >
            {t("Forgot password?")}
          </Link>
        </div>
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
        {t(pending ? "Signing in…" : "Sign in")}
      </button>
    </form>
  );
}
