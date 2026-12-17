/**
 * Session validity: hashing and matching opaque tokens, computing idle expiry, revoking a
 * session on sign-out, and an Express middleware that protected routes use to require a
 * valid, unrevoked, unexpired session.
 *
 * A session's `expiresAt` is a sliding idle expiry: every call `validateSession` approves
 * pushes it forward by `SESSION_IDLE_TIMEOUT_MINUTES`, so the session only lapses once it
 * has sat idle that long; signing out revokes it outright regardless of expiry.
 */
import bcrypt from "bcrypt";
import { and, eq, isNull } from "drizzle-orm";
import type { NextFunction, Request, Response } from "express";

import { db } from "../db.js";
import { SESSION_INVALID } from "../errors.js";
import { sessions } from "../schema.js";

/** How long an idle session stays valid with no activity, in minutes. Read fresh each
 * call, so a test that sets it before calling in sees its own value take effect. */
export function sessionIdleTimeoutMinutes(): number {
  return Number(process.env.SESSION_IDLE_TIMEOUT ?? 30);
}

/** The idle-expiry timestamp a session opened or renewed right now should carry. */
export function sessionExpiresAt(now: Date = new Date()): Date {
  return new Date(now.getTime() + sessionIdleTimeoutMinutes() * 60 * 1000);
}

export type SessionValidation =
  { ok: true; sessionId: string; userId: string } | { ok: false; error: typeof SESSION_INVALID };

/** The bearer token of an `Authorization: Bearer <token>` header, or undefined. */
export function bearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header) return undefined;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return undefined;
  return token;
}

/**
 * Checks `token` against every active (not revoked, not expired) session. On a match,
 * slides its idle expiry forward and reports the session and the user it belongs to.
 * Reports `SESSION_INVALID` for a missing, wrong, revoked or expired token.
 */
export async function validateSession(token: string | undefined): Promise<SessionValidation> {
  if (!token) return { ok: false, error: SESSION_INVALID };

  const database = await db();
  const now = new Date();
  const candidates = await database
    .select({
      id: sessions.id,
      userId: sessions.userId,
      tokenHash: sessions.tokenHash,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .where(isNull(sessions.revokedAt));

  for (const session of candidates) {
    if (session.expiresAt.getTime() <= now.getTime()) continue;
    const matches = await bcrypt.compare(token, session.tokenHash);
    if (!matches) continue;

    await database
      .update(sessions)
      .set({ expiresAt: sessionExpiresAt(now) })
      .where(eq(sessions.id, session.id));

    return { ok: true, sessionId: session.id, userId: session.userId };
  }

  return { ok: false, error: SESSION_INVALID };
}

export type RevokeResult = { ok: true } | { ok: false; error: typeof SESSION_INVALID };

/**
 * Revokes the active session matching `token`, so it can never be used again. Reports
 * `SESSION_INVALID` when the token names no active session (missing, wrong, already
 * revoked or expired).
 */
export async function revokeSession(token: string | undefined): Promise<RevokeResult> {
  const validated = await validateSession(token);
  if (!validated.ok) return validated;

  const database = await db();
  await database
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.id, validated.sessionId), isNull(sessions.revokedAt)));

  return { ok: true };
}

/**
 * Express middleware for a protected route: requires a valid session's bearer token,
 * answers `SESSION_INVALID` (401) otherwise, and otherwise attaches the session's user id
 * to `req` as `userId` for the handler to read.
 */
export async function requireSession(req: Request, res: Response, next: NextFunction) {
  const result = await validateSession(bearerToken(req));
  if (!result.ok) {
    res
      .status(result.error.status)
      .json({ error: result.error.error, message: result.error.message });
    return;
  }
  (req as Request & { userId: string }).userId = result.userId;
  next();
}
