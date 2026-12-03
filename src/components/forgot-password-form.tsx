"use client";

import { useActionState } from "react";
import { resetPasswordAction, type LoginState } from "@/app/actions/auth";
import { useLocale } from "@/components/locale-provider";

const initialState: LoginState = {};

export function ForgotPasswordForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    initialState,
  );
  const { t } = useLocale();

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="reset-email" className="label">
          {t("Email")}
        </label>
        <input
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          autoFocus
          className="field"
        />
      </div>
      <div>
        <label htmlFor="reset-phone" className="label">
          {t("Phone number")}
        </label>
        <input
          id="reset-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          className="field"
        />
      </div>
      <div>
        <label htmlFor="reset-password" className="label">
          {t("New password")}
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="field"
        />
        <p className="mt-1.5 text-[0.7rem] text-ink-soft">
          {t("At least 8 characters.")}
        </p>
      </div>
      <div>
        <label htmlFor="reset-confirm" className="label">
          {t("Confirm password")}
        </label>
        <input
          id="reset-confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="field"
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
        {t(pending ? "Updating password…" : "Update password")}
      </button>
    </form>
  );
}
