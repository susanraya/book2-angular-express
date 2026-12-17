import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-005 no password recovery when a password is forgotten", () => {
  it("TC-032 Failed login returns only a generic message with no recovery hint", async () => {
    const app = createApp();
    const pw = "Secret123!";

    const registered = await request(app).post("/auth/register").send({
      email: "dana@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    expect(typeof registered.body.sessionToken).toBe("string");

    const tok = registered.body.sessionToken;

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);

    const login = await request(app).post("/auth/login").send({
      email: "dana@example.com",
      password: "WrongPass1!",
    });

    expect(login.status).toBe(401);
    expect(login.body.sessionToken).toBeUndefined();
    expect(typeof login.body.message).toBe("string");
    expect(login.body.message.length).toBeGreaterThan(0);
    expect(login.body.message).not.toMatch(/reset|recover|email/i);

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(shelves.status).toBe(401);
  });

  it("TC-034 No password-reset or forgot-password endpoint exists on the server", async () => {
    const app = createApp();
    const pw = "Mia2024!";

    const registered = await request(app).post("/auth/register").send({
      email: "mia@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const forgot = await request(app).post("/auth/forgot-password").send({
      email: "mia@example.com",
    });
    expect(forgot.status).toBe(404);

    const reset = await request(app).post("/auth/reset-password").send({
      email: "mia@example.com",
    });
    expect(reset.status).toBe(404);

    const login = await request(app).post("/auth/login").send({
      email: "mia@example.com",
      password: pw,
    });

    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");
    expect(login.body.sessionToken.length).toBeGreaterThan(0);
  });
});
