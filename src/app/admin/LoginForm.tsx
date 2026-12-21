"use client";

import { useActionState } from "react";
import { login, type FormState } from "./actions";

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  const field = "mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-ink focus:border-brand focus:outline-none";
  return (
    <form action={action} className="mx-auto max-w-sm space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-extrabold text-ink">Admin login</h1>
      {!configured && <p className="text-sm text-red-600">Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ chars) on the server.</p>}
      <label className="block text-sm font-semibold text-ink">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>
      <label className="block text-sm font-semibold text-ink">Password<input name="password" type="password" autoComplete="current-password" required className={field} /></label>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p>}
      <button disabled={pending || !configured} className="w-full rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
