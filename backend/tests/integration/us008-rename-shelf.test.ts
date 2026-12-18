import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-008 rename a shelf", () => {
  it("TC-050 Rename owned shelf to a new unused valid name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss1";

    const registered = await request(app).post("/auth/register").send({
      email: "alice@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Mystery" });
    expect(created.status).toBe(201);
    const shelfId = created.body.id;

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Thriller" });

    expect(renamed.status).toBe(200);
    expect(renamed.body.name).toBe("Thriller");

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Thriller");
    expect(names).not.toContain("Mystery");
  });

  it("TC-051 Rename shelf to a 1-character name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss2";

    const registered = await request(app).post("/auth/register").send({
      email: "bella@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Cookbooks" });
    expect(created.status).toBe(201);
    const shelfId = created.body.id;

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "A" });

    expect(renamed.status).toBe(200);
    expect(renamed.body.name).toBe("A");

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("A");
  });

  it("TC-052 Rename shelf to a 100-character name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss3";

    const registered = await request(app).post("/auth/register").send({
      email: "carlos@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Travel" });
    expect(created.status).toBe(201);
    const shelfId = created.body.id;

    const longName = "A".repeat(100);

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: longName });

    expect(renamed.status).toBe(200);
    expect(renamed.body.name).toBe(longName);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain(longName);
  });

  it("TC-053 Rename shelf to a name used by another user's shelf", async () => {
    const app = createApp();
    const danaPw = "Str0ngP@ss4";
    const evanPw = "Str0ngP@ss5";

    const danaRegistered = await request(app).post("/auth/register").send({
      email: "dana@example.com",
      password: danaPw,
    });
    expect(danaRegistered.status).toBe(200);
    const danaTok1 = danaRegistered.body.sessionToken;

    const danaShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${danaTok1}`)
      .send({ name: "Nonfiction" });
    expect(danaShelf.status).toBe(201);
    const danaShelfId = danaShelf.body.id;

    const evanRegistered = await request(app).post("/auth/register").send({
      email: "evan@example.com",
      password: evanPw,
    });
    expect(evanRegistered.status).toBe(200);
    const evanTok = evanRegistered.body.sessionToken;

    const evanShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${evanTok}`)
      .send({ name: "Classics" });
    expect(evanShelf.status).toBe(201);

    const danaLogin = await request(app).post("/auth/login").send({
      email: "dana@example.com",
      password: danaPw,
    });
    expect(danaLogin.status).toBe(200);
    const danaTok = danaLogin.body.sessionToken;

    const renamed = await request(app)
      .patch(`/shelves/${danaShelfId}`)
      .set("Authorization", `Bearer ${danaTok}`)
      .send({ name: "Classics" });

    expect(renamed.status).toBe(200);
    expect(renamed.body.name).toBe("Classics");

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${danaTok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Classics");
  });

  it("TC-054 Attempt to rename a shelf not owned by the requester", async () => {
    const app = createApp();
    const fionaPw = "Str0ngP@ss6";
    const georgePw = "Str0ngP@ss7";

    const fionaRegistered = await request(app).post("/auth/register").send({
      email: "fiona@example.com",
      password: fionaPw,
    });
    expect(fionaRegistered.status).toBe(200);
    const fionaTok = fionaRegistered.body.sessionToken;

    const fionaShelf = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${fionaTok}`)
      .send({ name: "Diaries" });
    expect(fionaShelf.status).toBe(201);
    const fionaShelfId = fionaShelf.body.id;

    const georgeRegistered = await request(app).post("/auth/register").send({
      email: "george@example.com",
      password: georgePw,
    });
    expect(georgeRegistered.status).toBe(200);
    const georgeTok = georgeRegistered.body.sessionToken;

    const renamed = await request(app)
      .patch(`/shelves/${fionaShelfId}`)
      .set("Authorization", `Bearer ${georgeTok}`)
      .send({ name: "NewName" });

    expect(renamed.status).toBe(404);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${fionaTok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Diaries");
  });

  it("TC-056 Rename shelf to a name already used by another of the owner's shelves", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss8";

    const registered = await request(app).post("/auth/register").send({
      email: "irene@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const first = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Non-fiction" });
    expect(second.status).toBe(201);
    const secondId = second.body.id;

    const renamed = await request(app)
      .patch(`/shelves/${secondId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Fiction" });

    expect(renamed.status).toBe(409);
    expect(renamed.body.message).toMatch(/name is taken/i);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Non-fiction");
    expect(names).toContain("Fiction");
  });

  it("TC-058 Rename shelf with an empty name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss9";

    const registered = await request(app).post("/auth/register").send({
      email: "kara@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Sports" });
    expect(created.status).toBe(201);
    const shelfId = created.body.id;

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "" });

    expect(renamed.status).toBe(400);
    expect(typeof renamed.body.message).toBe("string");
    expect(renamed.body.message.length).toBeGreaterThan(0);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Sports");
  });

  it("TC-059 Rename shelf with a 101-character name", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss10";

    const registered = await request(app).post("/auth/register").send({
      email: "liam@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "Art" });
    expect(created.status).toBe(201);
    const shelfId = created.body.id;

    const overLongName = "B".repeat(101);

    const renamed = await request(app)
      .patch(`/shelves/${shelfId}`)
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: overLongName });

    expect(renamed.status).toBe(400);
    expect(typeof renamed.body.message).toBe("string");
    expect(renamed.body.message.length).toBeGreaterThan(0);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);
    expect(list.status).toBe(200);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Art");
  });
});
