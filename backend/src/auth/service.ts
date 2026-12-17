/**
 * Registration logic: duplicate-email check, password hashing, account creation, and
 * opening the new session the caller is signed in with.
 */
import { randomUUID } from "node:crypto";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

import { db } from "../db.js";
import { EMAIL_ALREADY_IN_USE, SIGN_IN_FAILED } from "../errors.js";
import { sessions, users } from "../schema.js";

const BCRYPT_ROUNDS = 10;
const SESSION_DURATION_HOURS = 24;

export type RegisterResult =
  | { ok: true; userId: string; email: string; sessionToken: string }
  | { ok: false; error: typeof EMAIL_ALREADY_IN_USE };

export type LoginResult =
  { ok: true; sessionToken: string } | { ok: false; error: typeof SIGN_IN_FAILED };

/**
 * Creates an account for `email`/`password`, hashing the password, and opens a new
 * session for it. Reports `EMAIL_ALREADY_IN_USE` instead when an account already has
 * that email.
 */
export async function registerUser(email: string, password: string): Promise<RegisterResult> {
  const database = await db();
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await database
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);
  if (existing.length > 0) {
    return { ok: false, error: EMAIL_ALREADY_IN_USE };
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const userId = randomUUID();
  const now = new Date();
  await database.insert(users).values({
    id: userId,
    email: normalizedEmail,
    passwordHash,
    createdAt: now,
  });

  const sessionToken = `${randomUUID()}${randomUUID()}`;
  const tokenHash = await bcrypt.hash(sessionToken, BCRYPT_ROUNDS);
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_HOURS * 60 * 60 * 1000);
  await database.insert(sessions).values({
    id: randomUUID(),
    userId,
    tokenHash,
    createdAt: now,
    expiresAt,
    revokedAt: null,
  });

  return { ok: true, userId, email: normalizedEmail, sessionToken };
}

/**
 * Verifies `email`/`password` against a registered account and, on success, opens a new
 * session and returns its opaque token. Reports `SIGN_IN_FAILED` for either a wrong
 * password or an unregistered email, with no way to tell the two apart.
 */
export async function loginUser(email: string, password: string): Promise<LoginResult> {
  const database = await db();
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await database
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  const user = existing[0];
  // Hash a password even when there is no account, so the response time does not reveal
  // whether the email was registered.
  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash ?? (await bcrypt.hash(randomUUID(), BCRYPT_ROUNDS)),
  );
  if (!user || !passwordMatches) {
    return { ok: false, error: SIGN_IN_FAILED };
  }

  const sessionToken = `${randomUUID()}${randomUUID()}`;
  const tokenHash = await bcrypt.hash(sessionToken, BCRYPT_ROUNDS);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_HOURS * 60 * 60 * 1000);
  await database.insert(sessions).values({
    id: randomUUID(),
    userId: user.id,
    tokenHash,
    createdAt: now,
    expiresAt,
    revokedAt: null,
  });

  return { ok: true, sessionToken };
}
