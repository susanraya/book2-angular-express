import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-001 self-register with email and password", () => {
  it("TC-015 register with a well-formed email and password succeeds", async () => {
    const pw = "Str0ngP@ss1";

    const response = await request(createApp()).post("/auth/register").send({
      email: "newuser1@example.com",
      password: pw,
    });

    expect(response.status).toBe(200);
    expect(response.body.email).toBe("newuser1@example.com");
    expect(typeof response.body.userId).toBe("string");
    expect(response.body.userId.length).toBeGreaterThan(0);
    expect(typeof response.body.sessionToken).toBe("string");
    expect(response.body.sessionToken.length).toBeGreaterThan(0);
  });

  it("TC-017 register with an already-used email is rejected", async () => {
    const app = createApp();
    const firstPw = "Str0ngP@ss3";
    const secondPw = "An0therP@ss4";

    const first = await request(app).post("/auth/register").send({
      email: "existing@example.com",
      password: firstPw,
    });
    expect(first.status).toBe(200);

    const second = await request(app).post("/auth/register").send({
      email: "existing@example.com",
      password: secondPw,
    });

    expect(second.status).toBe(409);
    expect(second.body.message).toMatch(/already in use/i);
  });

  it("TC-019 register with a malformed email is rejected", async () => {
    const pw = "Str0ngP@ss5";

    const response = await request(createApp()).post("/auth/register").send({
      email: "not-an-email",
      password: pw,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/email/i);
  });

  it("TC-020 register with a missing email is rejected", async () => {
    const pw = "Str0ngP@ss6";

    const response = await request(createApp()).post("/auth/register").send({
      email: "",
      password: pw,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/email/i);
  });

  it("TC-021 register with an empty password is rejected", async () => {
    const response = await request(createApp()).post("/auth/register").send({
      email: "validuser@example.com",
      password: "",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/password/i);
  });
});
