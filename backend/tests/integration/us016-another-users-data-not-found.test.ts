import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-016 another user's shelf or book returns not found", () => {
  it("TC-095 Viewing another user's shelf books returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss1";
    const bobPw = "Str0ngP@ss2";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`);

    expect(rejected.status).toBe(404);
    expect(rejected.body.title).toBeUndefined();
    expect(rejected.body.author).toBeUndefined();
    expect(JSON.stringify(rejected.body)).not.toMatch(/Mystery Favorites|Dragon Tattoo|Larsson/);

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].title).toBe("The Girl with the Dragon Tattoo");
  });

  it("TC-096 Renaming another user's shelf returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss3";
    const bobPw = "Str0ngP@ss4";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice2@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob2@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob2@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .patch(`/shelves/${aliceShelfId}`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ name: "Bob's Takeover" });

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice2@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Mystery Favorites");
    expect(names).not.toContain("Bob's Takeover");
  });

  it("TC-097 Deleting another user's shelf returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss5";
    const bobPw = "Str0ngP@ss6";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice3@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob3@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob3@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .delete(`/shelves/${aliceShelfId}`)
      .set("Authorization", `Bearer ${bobTok}`);

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice3@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Mystery Favorites");
  });

  it("TC-098 Adding a book to another user's shelf returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss7";
    const bobPw = "Str0ngP@ss8";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice4@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob4@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob4@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ title: "Bob's Book", author: "Bob Smith" });

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice4@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].title).toBe("The Girl with the Dragon Tattoo");
    const titles = list.body.map((b: { title: string }) => b.title);
    expect(titles).not.toContain("Bob's Book");
  });

  it("TC-100 Editing another user's book returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss9";
    const bobPw = "Str0ngP@ss10";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice5@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);
    const aliceBookId = aliceBook.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob5@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob5@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .patch(`/books/${aliceBookId}`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ title: "Hacked Title", author: "Hacker" });

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice5@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    const book = list.body.find((b: { id: string }) => b.id === aliceBookId);
    expect(book.title).toBe("The Girl with the Dragon Tattoo");
    expect(book.author).toBe("Stieg Larsson");
  });

  it("TC-101 Toggling the read status of another user's book returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss11";
    const bobPw = "Str0ngP@ss12";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice6@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);
    expect(aliceBook.body.isRead).toBe(false);
    const aliceBookId = aliceBook.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob6@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob6@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .patch(`/books/${aliceBookId}`)
      .set("Authorization", `Bearer ${bobTok}`)
      .send({ isRead: true });

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice6@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    const book = list.body.find((b: { id: string }) => b.id === aliceBookId);
    expect(book.isRead).toBe(false);
  });

  it("TC-102 Deleting another user's book returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss13";
    const bobPw = "Str0ngP@ss14";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice7@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);
    const aliceBookId = aliceBook.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob7@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob7@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .delete(`/books/${aliceBookId}`)
      .set("Authorization", `Bearer ${bobTok}`);

    expect(rejected.status).toBe(404);

    const aliceLogin = await request(app).post("/auth/login").send({
      email: "alice7@example.com",
      password: alicePw,
    });
    expect(aliceLogin.status).toBe(200);
    const aliceTok = aliceLogin.body.sessionToken;

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok}`);
    expect(list.status).toBe(200);
    const ids = list.body.map((b: { id: string }) => b.id);
    expect(ids).toContain(aliceBookId);
  });

  it("TC-104 Viewing another user's book via the shelf's book list returns not found", async () => {
    const app = createApp();
    const alicePw = "Str0ngP@ss15";
    const bobPw = "Str0ngP@ss16";

    const aliceRegistered = await request(app).post("/auth/register").send({
      email: "alice8@example.com",
      password: alicePw,
    });
    expect(aliceRegistered.status).toBe(200);
    const aliceTok1 = aliceRegistered.body.sessionToken;

    const aliceShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ name: "Mystery Favorites" });
    expect(aliceShelf.status).toBe(201);
    const aliceShelfId = aliceShelf.body.id;

    const aliceBook = await request(app)
      .post(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`)
      .send({ title: "The Girl with the Dragon Tattoo", author: "Stieg Larsson" });
    expect(aliceBook.status).toBe(201);
    expect(aliceBook.body.isRead).toBe(false);
    const aliceBookId = aliceBook.body.id;

    const bobRegistered = await request(app).post("/auth/register").send({
      email: "bob8@example.com",
      password: bobPw,
    });
    expect(bobRegistered.status).toBe(200);

    const bobLogin = await request(app).post("/auth/login").send({
      email: "bob8@example.com",
      password: bobPw,
    });
    expect(bobLogin.status).toBe(200);
    const bobTok = bobLogin.body.sessionToken;

    const rejected = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${bobTok}`);

    expect(rejected.status).toBe(404);
    expect(JSON.stringify(rejected.body)).not.toMatch(
      /Dragon Tattoo|Larsson|isRead|The Girl with the/,
    );

    const list = await request(app)
      .get(`/shelves/${aliceShelfId}/books`)
      .set("Authorization", `Bearer ${aliceTok1}`);
    expect(list.status).toBe(200);
    const book = list.body.find((b: { id: string }) => b.id === aliceBookId);
    expect(book.title).toBe("The Girl with the Dragon Tattoo");
    expect(book.author).toBe("Stieg Larsson");
    expect(book.isRead).toBe(false);
  });
});
