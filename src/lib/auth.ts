import { randomUUID } from "node:crypto";
import { connection } from "next/server";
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

async function readyDb() {
  await connection();
  return getDb();
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const userId = await readSessionUserId();
  if (!userId) return null;

  const db = await readyDb();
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

  const db = await readyDb();
  const existing = db
    .prepare(`SELECT id, password_hash FROM users WHERE email = ?`)
    .get(email) as { id: string; password_hash: string | null } | undefined;

  const passwordHash = hashPassword(password);

  if (existing) {
    if (existing.password_hash) {
      return { ok: false, error: "An account with that email already exists." };
    }
    // Legacy seed / bid-created row without a password — claim it.
    db.prepare(
      `UPDATE users SET name = ?, password_hash = ?, role = COALESCE(role, 'buyer') WHERE id = ?`,
    ).run(name, passwordHash, existing.id);
    await setSessionCookie(existing.id);
    const user = await getCurrentUser();
    if (!user) return { ok: false, error: "Could not create session." };
    return { ok: true, user };
  }

  const id = randomUUID();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, 'buyer')`,
  ).run(id, name, email, passwordHash);

  await setSessionCookie(id);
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

  const db = await readyDb();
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

  await setSessionCookie(row.id);
  return { ok: true, user: mapUser(row) };
}

export async function signOut(): Promise<void> {
  await clearSessionCookie();
}
