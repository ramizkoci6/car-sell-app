"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "@/app/actions/auth";

const initialState: AuthActionState = { status: "idle" };

const fieldClass =
  "w-full rounded-lg border border-line bg-background px-3 py-2 text-sm outline-none ring-accent/40 focus:ring-2";

export function SignInForm({ next = "/" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Email
        </span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue="demo@carbid.local"
          className={fieldClass}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Password
        </span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          defaultValue="demo1234"
          className={fieldClass}
        />
      </label>

      {state.status === "error" ? (
        <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="rounded-lg border border-line/80 bg-background/40 px-3 py-2 text-xs leading-relaxed text-muted">
        Demo: <span className="text-foreground">demo@carbid.local</span> /{" "}
        <span className="text-foreground">demo1234</span>
      </p>

      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link
          href={`/signup${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-accent-soft hover:text-accent"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm({ next = "/" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Name
        </span>
        <input
          name="name"
          type="text"
          autoComplete="name"
          required
          minLength={2}
          className={fieldClass}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Email
        </span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
        />
      </label>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Password
        </span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className={fieldClass}
        />
      </label>

      {state.status === "error" ? (
        <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#1a1208] transition hover:bg-accent-soft disabled:opacity-60"
      >
        {pending ? "Creating account…" : "Create account"}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={`/signin${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-accent-soft hover:text-accent"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
