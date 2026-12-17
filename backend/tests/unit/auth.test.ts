import { describe, expect, it } from "vitest";

import { LoginIn } from "../../src/api-models.js";
import { loginUser, registerUser } from "../../src/auth/service.js";

describe("loginUser", () => {
  it("ac004 signs in with the correct email and password and returns a session token", async () => {
    const pw = "Str0ngP@ss1";
    const registered = await registerUser("signin-ok@example.com", pw);
    expect(registered.ok).toBe(true);

    const result = await loginUser("signin-ok@example.com", pw);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.sessionToken).toBeTruthy();
  });

  it("ac004 signs in regardless of the email's letter case", async () => {
    const pw = "Str0ngP@ss2";
    await registerUser("CaseLogin@example.com", pw);

    const result = await loginUser("caselogin@example.com", pw);

    expect(result.ok).toBe(true);
  });

  it("ac005 rejects a correct email with a wrong password with a generic message", async () => {
    const pw = "Str0ngP@ss3";
    await registerUser("wrongpass@example.com", pw);

    const result = await loginUser("wrongpass@example.com", "WrongPass9");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("sign_in_failed");
  });

  it("ac005 rejects an unregistered email with the same generic message as a wrong password", async () => {
    const result = await loginUser("nobody-at-all@example.com", "AnyPass1");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("sign_in_failed");
    expect(result.error.message).toBe("Incorrect email or password");
  });
});

describe("LoginIn", () => {
  it("rejects a malformed email", () => {
    const parsed = LoginIn.safeParse({ email: "not-an-email", password: "some-password" });
    expect(parsed.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const parsed = LoginIn.safeParse({ email: "validuser@example.com", password: "" });
    expect(parsed.success).toBe(false);
  });
});
