"use client";

import { useActionState } from "react";
import { updateProfileAction, type ProfileState } from "@/app/actions/account";

const initialState: ProfileState = {};

export function CompleteProfileForm({ name, next }: { name: string; next: string }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label">Full name</label>
        <input name="name" defaultValue={name} required className="field" />
      </div>
      <div>
        <label className="label">Phone number</label>
        <input name="phone" required className="field" placeholder="01019775802" />
      </div>
      {state.error && <p className="text-sm text-[#a33b33]">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full">{pending ? "Saving…" : "Save and continue"}</button>
    </form>
  );
}
