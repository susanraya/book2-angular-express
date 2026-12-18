import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-017 responsive web application backed by PostgreSQL", () => {
  it("TC-109 Shelves and books data is complete for rendering on any screen size", async () => {
    const app = createApp();
    const pw = "Passw0rd!5";

    const registered = await request(app).post("/auth/register").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);

    const login = await request(app).post("/auth/login").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");
    const tok = login.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "History" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "SPQR", author: "Mary Beard" });
    expect(book.status).toBe(201);

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(shelves.status).toBe(200);
    const found = shelves.body.find((s: { name: string }) => s.name === "History");
    expect(found).toBeDefined();
    expect(typeof found.id).toBe("string");
    expect(found.name).toBe("History");

    const books = await request(app)
      .get(`/shelves/${found.id}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(books.status).toBe(200);
    const spqr = books.body.find((b: { title: string }) => b.title === "SPQR");
    expect(spqr).toBeDefined();
    expect(spqr.title).toBe("SPQR");
    expect(spqr.author).toBe("Mary Beard");
    expect(spqr.isRead).toBe(false);
  });

  it("TC-112 Created shelf and book persist across sign-in sessions", async () => {
    const app = createApp();
    const pw = "Passw0rd!1";

    const registered = await request(app).post("/auth/register").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(registered.status).toBe(201);
    expect(typeof registered.body.sessionToken).toBe("string");
    const tok1 = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok1}`)
      .send({ name: "Mystery Picks" });
    expect(shelf.status).toBe(201);
    expect(shelf.body.name).toBe("Mystery Picks");
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok1}`)
      .send({ title: "The Silent Patient", author: "Alex Michaelides" });
    expect(book.status).toBe(201);
    expect(book.body.isRead).toBe(false);

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok1}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);

    const login = await request(app).post("/auth/login").send({
      email: "dave@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");
    const tok2 = login.body.sessionToken;

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok2}`);
    expect(shelves.status).toBe(200);
    const foundShelf = shelves.body.find((s: { name: string }) => s.name === "Mystery Picks");
    expect(foundShelf).toBeDefined();

    const books = await request(app)
      .get(`/shelves/${foundShelf.id}/books`)
      .set("Authorization", `Bearer ${tok2}`);
    expect(books.status).toBe(200);
    const foundBook = books.body.find((b: { title: string }) => b.title === "The Silent Patient");
    expect(foundBook).toBeDefined();
    expect(foundBook.author).toBe("Alex Michaelides");
    expect(foundBook.isRead).toBe(false);
  });

  it("TC-113 Edits to a shelf name and a book's read status persist across sign-in sessions", async () => {
    const app = createApp();
    const pw = "Passw0rd!1";

    const registered = await request(app).post("/auth/register").send({
      email: "dave2@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok0 = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok0}`)
      .send({ name: "Mystery Picks" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok0}`)
      .send({ title: "The Silent Patient", author: "Alex Michaelides" });
    expect(book.status).toBe(201);
    expect(book.body.isRead).toBe(false);
    const bookId = book.body.id;

    const login1 = await request(app).post("/auth/login").send({
      email: "dave2@example.com",
      password: pw,
    });
    expect(login1.status).toBe(200);
    expect(typeof login1.body.sessionToken).toBe("string");
    const tok1 = login1.body.sessionToken;

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok1}`)
      .send({ name: "Mystery & Thriller Picks" });
    expect(renamed.status).toBe(200);
    expect(renamed.body.name).toBe("Mystery & Thriller Picks");

    const markedRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok1}`)
      .send({ isRead: true });
    expect(markedRead.status).toBe(200);
    expect(markedRead.body.isRead).toBe(true);

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok1}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);

    const login2 = await request(app).post("/auth/login").send({
      email: "dave2@example.com",
      password: pw,
    });
    expect(login2.status).toBe(200);
    expect(typeof login2.body.sessionToken).toBe("string");
    const tok2 = login2.body.sessionToken;

    const shelves = await request(app).get("/shelves").set("Authorization", `Bearer ${tok2}`);
    expect(shelves.status).toBe(200);
    const foundShelf = shelves.body.find(
      (s: { name: string }) => s.name === "Mystery & Thriller Picks",
    );
    expect(foundShelf).toBeDefined();

    const books = await request(app)
      .get(`/shelves/${foundShelf.id}/books`)
      .set("Authorization", `Bearer ${tok2}`);
    expect(books.status).toBe(200);
    const foundBook = books.body.find((b: { title: string }) => b.title === "The Silent Patient");
    expect(foundBook).toBeDefined();
    expect(foundBook.author).toBe("Alex Michaelides");
    expect(foundBook.isRead).toBe(true);
  });
});
