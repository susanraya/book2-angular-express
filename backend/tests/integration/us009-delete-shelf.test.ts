import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-009 delete a shelf and its books", () => {
  it("TC-039 Deleting an owned shelf cascades to its books and removes it from the list", async () => {
    const app = createApp();
    const pw = "Passw0rd1";

    const registered = await request(app).post("/auth/register").send({
      email: "lina@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Sci-Fi" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book1 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "1984", author: "George Orwell" });
    expect(book1.status).toBe(201);
    const bookId1 = book1.body.id;

    const book2 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book2.status).toBe(201);

    const deleted = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.deleted).toBe(true);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const ids = list.body.map((s: { id: string }) => s.id);
    expect(ids).not.toContain(shelfId);

    const books = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(books.status).toBe(404);

    const patched = await request(app)
      .patch(`/books/${bookId1}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "1984", author: "George Orwell" });
    expect(patched.status).toBe(404);
  });

  it("TC-040 Deleting another user's shelf is rejected as not found", async () => {
    const app = createApp();
    const miaPw = "Passw0rd1";
    const noahPw = "Passw0rd1";

    const miaRegistered = await request(app).post("/auth/register").send({
      email: "mia@example.com",
      password: miaPw,
    });
    expect(miaRegistered.status).toBe(200);
    const miaTok = miaRegistered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${miaTok}`)
      .send({ name: "Mia's Shelf" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${miaTok}`)
      .send({ title: "Emma", author: "Jane Austen" });
    expect(book.status).toBe(201);

    const noahRegistered = await request(app).post("/auth/register").send({
      email: "noah@example.com",
      password: noahPw,
    });
    expect(noahRegistered.status).toBe(200);
    const noahTok = noahRegistered.body.sessionToken;

    const deleted = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${noahTok}`);
    expect(deleted.status).toBe(404);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${miaTok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((s: { name: string }) => s.name);
    expect(names).toContain("Mia's Shelf");

    const books = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${miaTok}`);
    expect(books.status).toBe(200);
    const titles = books.body.map((b: { title: string }) => b.title);
    expect(titles).toContain("Emma");
  });
});
