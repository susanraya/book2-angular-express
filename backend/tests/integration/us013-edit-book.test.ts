import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-013 edit a book's title and author", () => {
  it("TC-089 Edit a book with valid title and author", async () => {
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
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobit", author: "J.R.R Tolkein" });
    expect(book.status).toBe(201);
    expect(book.body.title).toBe("The Hobit");
    expect(book.body.author).toBe("J.R.R Tolkein");
    const bookId = book.body.id;

    const edited = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });

    expect(edited.status).toBe(200);
    expect(edited.body.title).toBe("The Hobbit");
    expect(edited.body.author).toBe("J.R.R. Tolkien");

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    const edited1 = list.body.find((b: { id: string }) => b.id === bookId);
    expect(edited1.title).toBe("The Hobbit");
    expect(edited1.author).toBe("J.R.R. Tolkien");
  });

  it("TC-090 Cannot edit another user's book", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss2";
    const bobPw = "Str0ngP@ss3";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok}`)
      .send({ name: "Fiction" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(aliceBook.status).toBe(201);
    const aliceBookId = aliceBook.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);
    const bobTok = bobRegistered.body.sessionToken;

    const rejected = await request(app)
      .patch(`/books/${aliceBookId}`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ title: "Dune Messiah", author: "Frank Herbert" });

    expect(rejected.status).toBe(404);

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);

    expect(list.status).toBe(200);
    const stillThere = list.body.find((b: { id: string }) => b.id === aliceBookId);
    expect(stillThere.title).toBe("Dune");
    expect(stillThere.author).toBe("Frank Herbert");
  });

  it("TC-092 Reject edit with empty title", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss4";

    const registered = await request(app).post("/auth/register").send({
      email: "maria2@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book.status).toBe(201);
    const bookId = book.body.id;

    const rejected = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "", author: "J.R.R. Tolkien" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/title/i);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    const unchanged = list.body.find((b: { id: string }) => b.id === bookId);
    expect(unchanged.title).toBe("The Hobbit");
    expect(unchanged.author).toBe("J.R.R. Tolkien");
  });

  it("TC-093 Reject edit with empty author", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss5";

    const registered = await request(app).post("/auth/register").send({
      email: "maria3@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book.status).toBe(201);
    const bookId = book.body.id;

    const rejected = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/author/i);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    const unchanged = list.body.find((b: { id: string }) => b.id === bookId);
    expect(unchanged.title).toBe("The Hobbit");
    expect(unchanged.author).toBe("J.R.R. Tolkien");
  });
});
