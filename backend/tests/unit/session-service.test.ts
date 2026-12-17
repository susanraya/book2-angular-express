import { eq } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";

import { registerUser } from "../../src/auth/service.js";
import { revokeSession, validateSession } from "../../src/auth/session.js";
import { db } from "../../src/db.js";
import { sessions } from "../../src/schema.js";

const originalIdleTimeout = process.env.SESSION_IDLE_TIMEOUT;

afterEach(() => {
  if (originalIdleTimeout === undefined) {
    delete process.env.SESSION_IDLE_TIMEOUT;
  } else {
    process.env.SESSION_IDLE_TIMEOUT = originalIdleTimeout;
  }
});

describe("validateSession", () => {
  it("ac006 accepts a freshly issued session token", async () => {
    const registered = await registerUser("session-ok@example.com", "Str0ngP@ss1");
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const result = await validateSession(registered.sessionToken);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.userId).toBe(registered.userId);
  });

  it("ac007 rejects a missing token", async () => {
    const result = await validateSession(undefined);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("session_invalid");
  });

  it("ac007 rejects an unknown token", async () => {
    const result = await validateSession("not-a-real-token");

    expect(result.ok).toBe(false);
  });

  it("ac008 rejects a session past its idle expiry", async () => {
    const registered = await registerUser("session-expired@example.com", "Str0ngP@ss2");
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const database = await db();
    await database
      .update(sessions)
      .set({ expiresAt: new Date(Date.now() - 60 * 1000) })
      .where(eq(sessions.userId, registered.userId));

    const result = await validateSession(registered.sessionToken);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("session_invalid");
  });

  it("ac008 slides the idle expiry forward on each validated call", async () => {
    const registered = await registerUser("session-sliding@example.com", "Str0ngP@ss3");
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const database = await db();
    const before = await database
      .select({ expiresAt: sessions.expiresAt })
      .from(sessions)
      .where(eq(sessions.userId, registered.userId));

    await new Promise((resolve) => setTimeout(resolve, 10));
    const result = await validateSession(registered.sessionToken);
    expect(result.ok).toBe(true);

    const after = await database
      .select({ expiresAt: sessions.expiresAt })
      .from(sessions)
      .where(eq(sessions.userId, registered.userId));

    expect(after[0].expiresAt.getTime()).toBeGreaterThan(before[0].expiresAt.getTime());
  });
});

describe("revokeSession", () => {
  it("ac006 revokes an active session so it is no longer accepted", async () => {
    const registered = await registerUser("logout-ok@example.com", "Str0ngP@ss4");
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const revoked = await revokeSession(registered.sessionToken);
    expect(revoked.ok).toBe(true);

    const result = await validateSession(registered.sessionToken);
    expect(result.ok).toBe(false);
  });

  it("ac006 rejects a second revoke of an already-revoked token", async () => {
    const registered = await registerUser("logout-twice@example.com", "Str0ngP@ss5");
    expect(registered.ok).toBe(true);
    if (!registered.ok) return;

    const first = await revokeSession(registered.sessionToken);
    expect(first.ok).toBe(true);

    const second = await revokeSession(registered.sessionToken);
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error.error).toBe("session_invalid");
  });

  it("ac006 rejects revoking a missing token", async () => {
    const result = await revokeSession(undefined);

    expect(result.ok).toBe(false);
  });
});
