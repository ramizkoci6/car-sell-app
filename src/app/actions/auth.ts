"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { signIn, signOut, signUp } from "@/lib/auth";
import { limitClient } from "@/lib/rate-limit";

export type AuthActionState =
  | { status: "idle" }
  | { status: "error"; error: string };

function safeNextPath(raw: FormDataEntryValue | null): string {
  const next = String(raw ?? "/").trim() || "/";
  // Only same-origin relative paths: no protocol-relative, backslash, or nested scheme tricks.
  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    next.includes("://")
  ) {
    return "/";
  }
  return next;
}

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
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
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      status: "error",
      error: "Sign-up failed unexpectedly. Please try again.",
    };
  }
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  try {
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
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return {
      status: "error",
      error: "Sign-in failed unexpectedly. Please try again.",
    };
  }
}

export async function signOutAction(): Promise<void> {
  await signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
