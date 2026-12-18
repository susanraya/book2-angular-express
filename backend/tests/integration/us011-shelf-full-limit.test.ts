import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-011 shelf-full limit enforced when adding books", () => {
  it("TC-066 Adding a book to a full shelf is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const registered = await request(app).post("/auth/register").send({
      email: "mara@example.com",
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

    const beforeList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(beforeList.status).toBe(200);
    expect(beforeList.body).toHaveLength(50);

    const rejected = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The 51st Book", author: "Some Author" });

    expect(rejected.status).toBe(409);
    expect(typeof rejected.body.message).toBe("string");
    expect(rejected.body.message.length).toBeGreaterThan(0);

    const afterList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(afterList.status).toBe(200);
    expect(afterList.body).toHaveLength(50);
    const titles = afterList.body.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("The 51st Book");
  });

  it("TC-067 Adding the 50th book succeeds at the exact limit", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss2";

    const registered = await request(app).post("/auth/register").send({
      email: "leo@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const shelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "ToRead" });
    expect(shelf.status).toBe(201);
    const shelfId = shelf.body.id;

    for (let i = 0; i < 49; i += 1) {
      const created = await request(app)
        .post(`/shelves/${shelfId}/books`)
        .set("Authorization", `Bearer ${tok}`)
        .send({ title: `Book ${i}`, author: `Author ${i}` });
      expect(created.status).toBe(201);
    }

    const beforeList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);
    expect(beforeList.status).toBe(200);
    expect(beforeList.body).toHaveLength(49);

    const added = await request(app)
      .post(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ title: "The 50th Book", author: "Author Fifty" });

    expect(added.status).toBe(201);
    expect(added.body.title).toBe("The 50th Book");
    expect(added.body.author).toBe("Author Fifty");

    const afterList = await request(app)
      .get(`/shelves/${shelfId}/books`)
      .set("Authorization", `Bearer ${tok}`);

    expect(afterList.status).toBe(200);
    expect(afterList.body).toHaveLength(50);
    const titles = afterList.body.map((b: { title: string }) => b.title);
    expect(titles).toContain("The 50th Book");
  });
});
