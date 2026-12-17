import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-002 sign in to an existing account", () => {
  it("TC-001 Login with correct email and password returns a session token", async () => {
    const app = createApp();
    const pw = "StrongPass1";

    const registered = await request(app).post("/auth/register").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "alice@example.com",
      password: pw,
    });

    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");
    expect(login.body.sessionToken.length).toBeGreaterThan(0);

    const tok = login.body.sessionToken;

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(shelves.status).toBe(200);
    expect(Array.isArray(shelves.body)).toBe(true);
  });

  it("TC-003 Login with wrong password is rejected with a generic message", async () => {
    const app = createApp();
    const pw = "CorrectPass1";

    const registered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "bob@example.com",
      password: "WrongPass9",
    });

    expect(login.status).toBe(401);
    expect(login.body.sessionToken).toBeUndefined();
    expect(typeof login.body.message).toBe("string");
    expect(login.body.message.length).toBeGreaterThan(0);
  });

  it("TC-004 Login with an unregistered email returns the same generic message", async () => {
    const app = createApp();
    const pw = "CorrectPass1";

    const registered = await request(app).post("/auth/register").send({
      email: "bob2@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const wrongPassword = await request(app).post("/auth/login").send({
      email: "bob2@example.com",
      password: "WrongPass9",
    });
    expect(wrongPassword.status).toBe(401);

    const unregisteredEmail = await request(app).post("/auth/login").send({
      email: "ghost@example.com",
      password: "AnyPass1",
    });

    expect(unregisteredEmail.status).toBe(401);
    expect(unregisteredEmail.body.sessionToken).toBeUndefined();
    expect(unregisteredEmail.body.message).toBe(wrongPassword.body.message);
  });
});
