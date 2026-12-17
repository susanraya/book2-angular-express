import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-003 sign out and end the session", () => {
  it("TC-024 Logout revokes the session token", async () => {
    const app = createApp();
    const pw = "Str0ngPass!1";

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

    const tok = login.body.sessionToken;

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(shelves.status).toBe(401);
  });

  it("TC-026 Logging out twice with the same token is rejected the second time", async () => {
    const app = createApp();
    const pw = "Str0ngPass!4";

    const registered = await request(app).post("/auth/register").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");

    const tok = login.body.sessionToken;

    const firstLogout = await request(app)
      .post("/auth/logout")
      .set("Authorization", `Bearer ${tok}`);
    expect(firstLogout.status).toBe(200);
    expect(firstLogout.body.loggedOut).toBe(true);

    const secondLogout = await request(app)
      .post("/auth/logout")
      .set("Authorization", `Bearer ${tok}`);
    expect(secondLogout.status).toBe(401);
  });

  it("TC-027 Shelf and book endpoints reject a revoked session", async () => {
    const app = createApp();
    const pw = "Str0ngPass!2";

    const registered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "bob@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");

    const tok = login.body.sessionToken;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });
    expect(createShelf.status).toBe(200);
    expect(typeof createShelf.body.id).toBe("string");

    const shelfId = createShelf.body.id;

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(shelves.status).toBe(401);

    const books = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(books.status).toBe(401);
  });

  it("TC-029 Idle session expiry invalidates the token", async () => {
    const app = createApp();
    const pw = "Str0ngPass!3";
    const previousIdleTimeout = process.env.SESSION_IDLE_TIMEOUT;
    // Set the configured idle expiry to a near-instant value so the test can
    // observe a real idle expiry (SESSION_IDLE_TIMEOUT plus a margin of
    // inactivity) without waiting out the full configured duration in real time.
    process.env.SESSION_IDLE_TIMEOUT = "0.01";

    try {
      const registered = await request(app).post("/auth/register").send({
        email: "carol@example.com",
        password: pw,
      });
      expect(registered.status).toBe(200);

      const login = await request(app).post("/auth/login").send({
        email: "carol@example.com",
        password: pw,
      });
      expect(login.status).toBe(200);
      expect(typeof login.body.sessionToken).toBe("string");

      const tok = login.body.sessionToken;

      // Wait for the (now near-instant) SESSION_IDLE_TIMEOUT plus a margin,
      // with no further calls made on the token in between.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
      expect(shelves.status).toBe(401);
    } finally {
      if (previousIdleTimeout === undefined) {
        delete process.env.SESSION_IDLE_TIMEOUT;
      } else {
        process.env.SESSION_IDLE_TIMEOUT = previousIdleTimeout;
      }
    }
  });
});
