import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-015 delete a book", () => {
  it("TC-062 Delete an owned book removes it from the shelf list", async () => {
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

    const dune = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Dune", author: "Frank Herbert" });
    expect(dune.status).toBe(201);
    const duneId = dune.body.id;

    const hobbit = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Hobbit", author: "J.R.R. Tolkien" });
    expect(hobbit.status).toBe(201);
    const hobbitId = hobbit.body.id;

    const mistborn = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "Mistborn", author: "Brandon Sanderson" });
    expect(mistborn.status).toBe(201);
    const mistbornId = mistborn.body.id;

    const deleted = await request(app)
      .delete(`/books/${hobbitId}`)
      .set("Authorization", `Bearer ${tok}`);

    expect(deleted.status).toBe(200);
    expect(deleted.body.deleted).toBe(true);

    const list = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(2);
    const ids = list.body.map((b: { id: string }) => b.id);
    expect(ids).toContain(duneId);
    expect(ids).toContain(mistbornId);
    expect(ids).not.toContain(hobbitId);
  });

  it("TC-063 Deleting another user's book returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss2";
    const bobPw = "Str0ngP@ss3";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice2@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok = aliceRegistered.body.sessionToken;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);
    const bobTok = bobRegistered.body.sessionToken;

    const bobShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ name: "Sci-Fi" });
    expect(bobShelf.status).toBe(201);
    const bobShelfId = bobShelf.body.id;

    const foundation = await request(app)
      .post(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ title: "Foundation", author: "Isaac Asimov" });
    expect(foundation.status).toBe(201);
    const foundationId = foundation.body.id;

    const rejected = await request(app)
      .delete(`/books/${foundationId}`)
      .set("Authorization", `Bearer ${aliceTok}`);

    expect(rejected.status).toBe(404);

    const list = await request(app)
      .get(`/shelves/${bobShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(foundationId);
    expect(list.body[0].title).toBe("Foundation");
  });

  it("TC-064 Deleting a non-existent book returns not found", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss4";

    const registered = await request(app).post("/auth/register").send({
      email: "alice3@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const rejected = await request(app)
      .delete("/books/BK-999")
      .set("Authorization", `Bearer ${tok}`);

    expect(rejected.status).toBe(404);
  });
});
