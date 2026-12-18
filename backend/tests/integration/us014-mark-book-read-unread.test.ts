import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-014 mark a book read or unread", () => {
  it("TC-070 Mark an unread book as read", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const registered = await request(app).post("/auth/register").send({
      email: "maria@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book.status).toBe(201);
    expect(book.body.isRead).toBe(false);
    const bookId = book.body.id;

    const patched = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });

    expect(patched.status).toBe(200);
    expect(patched.body.isRead).toBe(true);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    const found = list.body.find((b: { id: string }) => b.id === bookId);
    expect(found.title).toBe("Dune");
    expect(found.author).toBe("Frank Herbert");
    expect(found.isRead).toBe(true);

    const recheck = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(recheck.status).toBe(200);
    const found1 = recheck.body.find((b: { id: string }) => b.id === bookId);
    expect(found1.isRead).toBe(true);
  });

  it("TC-072 Cannot mark another user's book as read", async () => {
    const app = createApp();
    const oliviaPw = "Str0ngP@ss2";
    const mariaPw = "Str0ngP@ss3";

    const oliviaRegistered = await request(app).post("/auth/register").send({
      email: "olivia@example.com",
      password: oliviaPw,
    });
    expect(oliviaRegistered.status).toBe(200);
    const oliviaTok = oliviaRegistered.body.sessionToken;

    const oliviaShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${oliviaTok}`)
      .send({ name: "Classics" });
    expect(oliviaShelf.status).toBe(201);
    const oliviaShelfId = oliviaShelf.body.id;

    const oliviaBook = await request(app)
      .post(`/shelves/${oliviaShelfId}/books`)
      .set("Authorization", `Bearer ${oliviaTok}`)
      .send({ title: "Moby Dick", author: "Herman Melville" });
    expect(oliviaBook.status).toBe(201);
    expect(oliviaBook.body.isRead).toBe(false);
    const oliviaBookId = oliviaBook.body.id;

    const mariaRegistered = await request(app).post("/auth/register").send({
      email: "maria2@example.com",
      password: mariaPw,
    });
    expect(mariaRegistered.status).toBe(200);
    const mariaTok = mariaRegistered.body.sessionToken;

    const rejected = await request(app)
      .patch(`/books/${oliviaBookId}`)
      .set("Authorization", `Bearer ${mariaTok}`)
      .send({ isRead: true });

    expect(rejected.status).toBe(404);

    const list = await request(app)
      .get(`/shelves/${oliviaShelfId}/books`)
      .set("Authorization", `Bearer ${oliviaTok}`);

    expect(list.status).toBe(200);
    const stillThere = list.body.find((b: { id: string }) => b.id === oliviaBookId);
    expect(stillThere.title).toBe("Moby Dick");
    expect(stillThere.author).toBe("Herman Melville");
    expect(stillThere.isRead).toBe(false);
  });

  it("TC-073 Mark a read book as unread", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss4";

    const registered = await request(app).post("/auth/register").send({
      email: "maria3@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fantasy" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune Messiah", author: "Frank Herbert" });
    expect(book.status).toBe(201);
    const bookId = book.body.id;

    const markRead = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.isRead).toBe(true);

    const patched = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: false });

    expect(patched.status).toBe(200);
    expect(patched.body.isRead).toBe(false);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    const found = list.body.find((b: { id: string }) => b.id === bookId);
    expect(found.title).toBe("Dune Messiah");
    expect(found.author).toBe("Frank Herbert");
    expect(found.isRead).toBe(false);

    const recheck = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(recheck.status).toBe(200);
    const found1 = recheck.body.find((b: { id: string }) => b.id === bookId);
    expect(found1.isRead).toBe(false);
  });

  it("TC-075 Cannot mark another user's book as unread", async () => {
    const app = createApp();
    const oliviaPw = "Str0ngP@ss5";
    const mariaPw = "Str0ngP@ss6";

    const oliviaRegistered = await request(app).post("/auth/register").send({
      email: "olivia2@example.com",
      password: oliviaPw,
    });
    expect(oliviaRegistered.status).toBe(200);
    const oliviaTok = oliviaRegistered.body.sessionToken;

    const oliviaShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${oliviaTok}`)
      .send({ name: "Classics" });
    expect(oliviaShelf.status).toBe(201);
    const oliviaShelfId = oliviaShelf.body.id;

    const oliviaBook = await request(app)
      .post(`/shelves/${oliviaShelfId}/books`)
      .set("Authorization", `Bearer ${oliviaTok}`)
      .send({ title: "War and Peace", author: "Leo Tolstoy" });
    expect(oliviaBook.status).toBe(201);
    const oliviaBookId = oliviaBook.body.id;

    const markRead = await request(app)
      .patch(`/books/${oliviaBookId}`)
      .set("Authorization", `Bearer ${oliviaTok}`)
      .send({ isRead: true });
    expect(markRead.status).toBe(200);
    expect(markRead.body.isRead).toBe(true);

    const mariaRegistered = await request(app).post("/auth/register").send({
      email: "maria4@example.com",
      password: mariaPw,
    });
    expect(mariaRegistered.status).toBe(200);
    const mariaTok = mariaRegistered.body.sessionToken;

    const rejected = await request(app)
      .patch(`/books/${oliviaBookId}`)
      .set("Authorization", `Bearer ${mariaTok}`)
      .send({ isRead: false });

    expect(rejected.status).toBe(404);

    const list = await request(app)
      .get(`/shelves/${oliviaShelfId}/books`)
      .set("Authorization", `Bearer ${oliviaTok}`);

    expect(list.status).toBe(200);
    const stillThere = list.body.find((b: { id: string }) => b.id === oliviaBookId);
    expect(stillThere.title).toBe("War and Peace");
    expect(stillThere.author).toBe("Leo Tolstoy");
    expect(stillThere.isRead).toBe(true);
  });
});
