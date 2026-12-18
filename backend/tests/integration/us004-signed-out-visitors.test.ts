import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-004 signed-out visitors see only the sign-in page", () => {
  it("TC-007 Listing shelves without a session is rejected", async () => {
    const app = createApp();

    const shelves = await request(app).get("/shelves");

    expect(shelves.status).toBe(401);
    expect(Array.isArray(shelves.body)).toBe(false);
    expect(shelves.body.shelves).toBeUndefined();
    expect(shelves.body.name).toBeUndefined();
    expect(shelves.body.id).toBeUndefined();
  });

  it("TC-008 Listing a shelf's books without a session is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngPass!5";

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
    const tok = login.body.sessionToken;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const createBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(createBook.status).toBe(200);

    const books = await request(app).get(`/shelves/${shelfId}/books`);

    expect(books.status).toBe(401);
    expect(JSON.stringify(books.body)).not.toMatch(/Dune/);
    expect(JSON.stringify(books.body)).not.toMatch(/Frank Herbert/);
  });

  it("TC-009 Creating a shelf without a session is rejected", async () => {
    const app = createApp();

    const createShelf = await request(app).post("/shelves").send({ name: "My Shelf" });

    expect(createShelf.status).toBe(401);

    const pw = "Str0ngPass!6";
    const registered = await request(app).post("/auth/register").send({
      email: "checker@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "checker@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    const tok = login.body.sessionToken;

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(shelves.status).toBe(200);
    expect(Array.isArray(shelves.body)).toBe(true);
    const names = shelves.body.map((shelf: { name?: string }) => shelf.name);
    expect(names).not.toContain("My Shelf");
  });

  it("TC-010 Reaching book content with an invalid token is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngPass!7";

    const registered = await request(app).post("/auth/register").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "alice2@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    const tok = login.body.sessionToken;

    const createShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(createShelf.status).toBe(201);
    const shelfId = createShelf.body.id;

    const createBook = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(createBook.status).toBe(200);

    const books = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", "Bearer not-a-real-token");

    expect(books.status).toBe(401);
    expect(JSON.stringify(books.body)).not.toMatch(/Dune/);
    expect(JSON.stringify(books.body)).not.toMatch(/Frank Herbert/);
  });
});
