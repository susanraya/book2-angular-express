import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-010 add a book to a shelf", () => {
  it("TC-082 Add a book with title and author to a shelf below its limit", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const registered = await request(app).post("/auth/register").send({
      email: "alice@example.com",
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

    const book1 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book1.status).toBe(201);

    const book2 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Mistborn", author: "Brandon Sanderson" });
    expect(book2.status).toBe(201);

    const added = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });

    expect(added.status).toBe(201);
    expect(added.body.title).toBe("Dune");
    expect(added.body.author).toBe("Frank Herbert");
    expect(added.body.isRead).toBe(false);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(3);
    expect(list.body[0].title).toBe("Dune");
    expect(list.body[0].author).toBe("Frank Herbert");
    expect(list.body[0].isRead).toBe(false);
    const titles = list.body.slice(1).map((b: { title: string }) => b.title);
    expect(titles).toContain("The Hobbit");
    expect(titles).toContain("Mistborn");
  });

  it("TC-084 Adding a book to a shelf at its book limit is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss2";

    const registered = await request(app).post("/auth/register").send({
      email: "carol@example.com",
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
      .send({ title: "New Book", author: "Someone Writer" });

    expect(rejected.status).toBe(409);
    expect(typeof rejected.body.message).toBe("string");
    expect(rejected.body.message.length).toBeGreaterThan(0);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(50);
    const titles = list.body.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("New Book");
  });

  it("TC-085 Adding a book to another user's shelf is rejected as not found", async () => {
    const app = createApp();
    const danPw = "Str0ngP@ss3";
    const erinPw = "Str0ngP@ss4";

    const erinRegistered = await request(app).post("/auth/register").send({
      email: "erin@example.com",
      password: erinPw,
    });
    expect(erinRegistered.status).toBe(200);
    const erinTok = erinRegistered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${erinTok}`)
      .send({ name: "Erin's Shelf" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const danRegistered = await request(app).post("/auth/register").send({
      email: "dan@example.com",
      password: danPw,
    });
    expect(danRegistered.status).toBe(200);
    const danTok = danRegistered.body.sessionToken;

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${danTok}`)
      .send({ title: "Book X", author: "Author Y" });

    expect(rejected.status).toBe(404);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${erinTok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(0);
  });

  it("TC-086 Adding a book with a missing title is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss5";

    const registered = await request(app).post("/auth/register").send({
      email: "alice2@example.com",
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

    const book1 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book1.status).toBe(201);

    const book2 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Mistborn", author: "Brandon Sanderson" });
    expect(book2.status).toBe(201);

    const book3 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book3.status).toBe(201);

    const beforeList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(beforeList.status).toBe(200);
    const countBefore = beforeList.body.length;

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "", author: "Jane Doe" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/title/i);
    expect(rejected.body.message).toMatch(/author/i);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(countBefore);
    const titles = list.body.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("Jane Doe");
  });

  it("TC-087 Adding a book with a missing author is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss6";

    const registered = await request(app).post("/auth/register").send({
      email: "alice3@example.com",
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

    const book1 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "J.R.R. Tolkien" });
    expect(book1.status).toBe(201);

    const book2 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Mistborn", author: "Brandon Sanderson" });
    expect(book2.status).toBe(201);

    const book3 = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(book3.status).toBe(201);

    const beforeList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(beforeList.status).toBe(200);
    const countBefore = beforeList.body.length;

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The Hobbit", author: "" });

    expect(rejected.status).toBe(400);
    expect(rejected.body.message).toMatch(/title/i);
    expect(rejected.body.message).toMatch(/author/i);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(countBefore);
  });
});
