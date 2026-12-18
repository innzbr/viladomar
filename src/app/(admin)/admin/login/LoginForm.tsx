"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mx-auto mt-32 w-full max-w-sm space-y-4 rounded-lg bg-white p-8 shadow">
      <h1 className="text-xl font-medium">Vila do Mar · Admin</h1>
      <input
        name="password"
        type="password"
        required
        placeholder="Senha"
        className="w-full rounded border border-black/15 px-3 py-2"
      />
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button disabled={pending} className="w-full rounded bg-sea px-4 py-2 text-white disabled:opacity-60">
        Entrar
      </button>
    </form>
  );
}
