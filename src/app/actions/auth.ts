"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signIn, signOut, signUp } from "@/lib/auth";
import { limitClient } from "@/lib/rate-limit";

export type AuthActionState =
  | { status: "idle" }
  | { status: "error"; error: string };

function safeNextPath(raw: FormDataEntryValue | null): string {
  const next = String(raw ?? "/").trim() || "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const limited = await limitClient("auth:signup", 8, 60_000);
  if (!limited.ok) {
    return {
      status: "error",
      error: `Too many sign-up attempts. Try again in ${limited.retryAfterSec}s.`,
    };
  }

  const result = await signUp({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!result.ok) {
    return { status: "error", error: result.error };
  }

  revalidatePath("/", "layout");
  redirect(safeNextPath(formData.get("next")));
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const limited = await limitClient("auth:signin", 10, 60_000);
  if (!limited.ok) {
    return {
      status: "error",
      error: `Too many sign-in attempts. Try again in ${limited.retryAfterSec}s.`,
    };
  }

  const result = await signIn({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (!result.ok) {
    return { status: "error", error: result.error };
  }

  revalidatePath("/", "layout");
  redirect(safeNextPath(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  await signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
