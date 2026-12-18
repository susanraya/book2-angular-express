import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-012 view a shelf's books newest-first", () => {
  it("TC-076 Shelf books returned newest-first with title, author and read status", async () => {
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
      .send({ name: "Classics" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const dune = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(dune.status).toBe(201);
    expect(dune.body.isRead).toBe(false);
    const duneId = dune.body.id;

    const neuromancer = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Neuromancer", author: "William Gibson" });
    expect(neuromancer.status).toBe(201);
    expect(neuromancer.body.isRead).toBe(false);
    const neuromancerId = neuromancer.body.id;

    const patched = await request(app)
      .patch(`/books/${neuromancerId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ isRead: true });
    expect(patched.status).toBe(200);
    expect(patched.body.isRead).toBe(true);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(2);
    expect(list.body[0].id).toBe(neuromancerId);
    expect(list.body[0].title).toBe("Neuromancer");
    expect(list.body[0].author).toBe("William Gibson");
    expect(list.body[0].isRead).toBe(true);
    expect(list.body[1].id).toBe(duneId);
    expect(list.body[1].title).toBe("Dune");
    expect(list.body[1].author).toBe("Frank Herbert");
    expect(list.body[1].isRead).toBe(false);
  });

  it("TC-078 Cannot list books of a shelf owned by another user", async () => {
    const app = createApp();
    const bobPw = "Str0ngP@ss2";
    const alicePw = "Str0ngP@ss3";

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);
    const bobTok = bobRegistered.body.sessionToken;

    const bobShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ name: "Bob Shelf" });
    expect(bobShelf.status).toBe(201);
    const bobShelfId = bobShelf.body.id;

    const bobBook = await request(app)
      .post(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ title: "Siddhartha", author: "Hermann Hesse" });
    expect(bobBook.status).toBe(201);

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice2@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok = aliceRegistered.body.sessionToken;

    const rejected = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);

    expect(rejected.status).toBe(404);
    expect(rejected.body.title).toBeUndefined();
    expect(rejected.body.author).toBeUndefined();

    const stillThere = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`);
    expect(stillThere.status).toBe(200);
    expect(stillThere.body).toHaveLength(1);
    expect(stillThere.body[0].title).toBe("Siddhartha");
  });

  it("TC-080 Empty shelf returns empty book list", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss4";

    const registered = await request(app).post("/auth/register").send({
      email: "alice3@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Wishlist" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(0);
  });
});
