import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { RegisterIn } from "../api-models.js";
import { db } from "../db.js";
import { users } from "../schema.js";
import { registerUser } from "./service.js";

describe("registerUser", () => {
  it("ac001 creates an account, hashes the password, and signs in", async () => {
    const result = await registerUser("newuser1@example.com", "Str0ngP@ss1");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.email).toBe("newuser1@example.com");
    expect(result.sessionToken).toBeTruthy();

    const database = await db();
    const rows = await database.select().from(users).where(eq(users.email, "newuser1@example.com"));
    expect(rows).toHaveLength(1);
    expect(rows[0].passwordHash).not.toBe("Str0ngP@ss1");
    expect(rows[0].passwordHash.length).toBeGreaterThan(0);
  });

  it("ac002 rejects an email that already has an account, and creates no duplicate", async () => {
    const first = await registerUser("existing@example.com", "Str0ngP@ss3");
    expect(first.ok).toBe(true);

    const second = await registerUser("existing@example.com", "AnotherPass1");
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error.error).toBe("email_already_in_use");

    const database = await db();
    const rows = await database.select().from(users).where(eq(users.email, "existing@example.com"));
    expect(rows).toHaveLength(1);
  });

  it("ac002 rejects a duplicate email regardless of letter case", async () => {
    const first = await registerUser("CaseUser@example.com", "Str0ngP@ss1");
    expect(first.ok).toBe(true);

    const second = await registerUser("caseuser@example.com", "AnotherPass1");
    expect(second.ok).toBe(false);
  });
});

describe("RegisterIn", () => {
  it("ac003 rejects a malformed email", () => {
    const parsed = RegisterIn.safeParse({ email: "not-an-email", password: "GoodPass1" });
    expect(parsed.success).toBe(false);
  });

  it("ac003 rejects a missing email", () => {
    const parsed = RegisterIn.safeParse({ email: "", password: "GoodPass1" });
    expect(parsed.success).toBe(false);
  });

  it("ac003 rejects an empty password", () => {
    const parsed = RegisterIn.safeParse({ email: "validuser@example.com", password: "" });
    expect(parsed.success).toBe(false);
  });
});
