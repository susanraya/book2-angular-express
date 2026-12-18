import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

const PAYMENT_PATTERN = /pay|payment|billing|charge|subscri|upgrade|plan/i;

function expectNoPaymentMention(body: unknown) {
  const text = JSON.stringify(body ?? {});
  expect(text).not.toMatch(PAYMENT_PATTERN);
}

describe("US-018 free app with no payments", () => {
  it("TC-105 Core feature usage never returns a payment-required response", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const registered = await request(app).post("/auth/register").send({
      email: "susan.q.free1@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    expectNoPaymentMention(registered.body);

    const login = await request(app).post("/auth/login").send({
      email: "susan.q.free1@example.com",
      password: pw,
    });
    expect(login.status).toBe(200);
    expect(typeof login.body.sessionToken).toBe("string");
    expect(login.body.sessionToken.length).toBeGreaterThan(0);
    expectNoPaymentMention(login.body);

    const tok = login.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction Favourites" });
    expect(shelf.status).toBe(201);
    expectNoPaymentMention(shelf.body);
    const shelfId = shelf.body.id;

    const book = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book.status).toBe(201);
    expectNoPaymentMention(book.body);
    const bookId = book.body.id;

    const updated = await request(app)
      .patch(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });
    expect(updated.status).toBe(200);
    expectNoPaymentMention(updated.body);

    const deletedBook = await request(app)
      .delete(`/books/${bookId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deletedBook.status).toBe(200);
    expectNoPaymentMention(deletedBook.body);

    const deletedShelf = await request(app)
      .delete(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`);
    expect(deletedShelf.status).toBe(200);
    expectNoPaymentMention(deletedShelf.body);

    const logout = await request(app).post("/auth/logout").set("Authorization", `Bearer ${tok}`);
    expect(logout.status).toBe(200);
    expect(logout.body.loggedOut).toBe(true);
    expectNoPaymentMention(logout.body);
  });

  it("TC-107 Reaching the shelf book limit gives a full-shelf message, not a payment prompt", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss2";

    const registered = await request(app).post("/auth/register").send({
      email: "liam.free@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Packed Shelf" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    for (let i = 0; i < 50; i += 1) {
      const created = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book ${i}`, author: `Author ${i}` });
      expect(created.status).toBe(201);
    }

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Extra Book", author: "Extra Author" });

    expect(rejected.status).toBe(409);
    expect(typeof rejected.body.message).toBe("string");
    expect(rejected.body.message.length).toBeGreaterThan(0);
    expectNoPaymentMention(rejected.body);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(50);
    const titles = list.body.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("Extra Book");
  });
});
