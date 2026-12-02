import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { validatePassword } from "@/lib/password-policy";
import {
  clearSessionCookie,
  readSessionUserId,
  setSessionCookie,
} from "@/lib/session";
import type { AuthUser, UserRole } from "@/lib/types";

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string | null;
  role: string;
};

function mapUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: (row.role as UserRole) || "buyer",
  };
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function readyDb() {
  // Do not call next/server `connection()` here — auth runs from Server Actions
  // as well as RSC, and `connection()` is only needed for prerender boundaries.
  return getDb();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const userId = await readSessionUserId();
  if (!userId) return null;

  const db = readyDb();
  const row = db
    .prepare(
      `SELECT id, name, email, password_hash, role FROM users WHERE id = ?`,
    )
    .get(userId) as UserRow | undefined;

  if (!row) return null;
  return mapUser(row);
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };

export async function signUp(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (name.length < 2) {
    return { ok: false, error: "Enter a name (at least 2 characters)." };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { ok: false, error: passwordError };
  }

  const db = readyDb();
  const existing = db
    .prepare(`SELECT id, password_hash FROM users WHERE email = ?`)
    .get(email) as { id: string; password_hash: string | null } | undefined;

  if (existing) {
    // Same message whether the row is passwordless/seed or already registered.
    return {
      ok: false,
      error: "Could not create that account. Try a different email or sign in.",
    };
  }

  const passwordHash = hashPassword(password);
  const id = randomUUID();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'buyer')`,
  ).run(id, name, email, passwordHash);

  try {
    await setSessionCookie(id);
  } catch {
    return {
      ok: false,
      error: "Account created but session could not be started. Try signing in.",
    };
  }
  return {
    ok: true,
    user: { id, name, email, role: "buyer" },
  };
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  const db = readyDb();
  const row = db
    .prepare(
      `SELECT id, name, email, password_hash, role FROM users WHERE email = ?`,
    )
    .get(email) as UserRow | undefined;

  if (!row?.password_hash) {
    return { ok: false, error: "Invalid email or password." };
  }

  if (!verifyPassword(password, row.password_hash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  try {
    await setSessionCookie(row.id);
  } catch {
    return {
      ok: false,
      error: "Could not start a session. Try again in a moment.",
    };
  }
  return { ok: true, user: mapUser(row) };
}

export async function signOut(): Promise<void> {
  await clearSessionCookie();
}
