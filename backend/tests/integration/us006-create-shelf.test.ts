import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-006 create a shelf", () => {
  it("TC-042 Create a shelf with a valid name succeeds", async () => {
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
      .send({ name: "Fantasy Reads" });

    expect(created.status).toBe(201);
    expect(created.body.name).toBe("Fantasy Reads");

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].name).toBe("Fantasy Reads");
  });

  it("TC-044 Creating a shelf with a name already in use is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss2";

    const registered = await request(app).post("/auth/register").send({
      email: "carol@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const first = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "History" });

    expect(first.status).toBe(201);
    expect(first.body.name).toBe("History");

    const second = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "History" });

    expect(second.status).toBe(409);
    expect(second.body.message).toMatch(/name is taken/i);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].name).toBe("History");
  });

  it("TC-046 Creating a shelf with an empty name is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss3";

    const registered = await request(app).post("/auth/register").send({
      email: "erin@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: "" });

    expect(created.status).toBe(400);
    expect(typeof created.body.message).toBe("string");
    expect(created.body.message.length).toBeGreaterThan(0);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(0);
  });

  it("TC-047 Creating a shelf with an over-length name is rejected", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss4";

    const registered = await request(app).post("/auth/register").send({
      email: "frank@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const overLongName = "A".repeat(101);

    const created = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${tok}`)
      .send({ name: overLongName });

    expect(created.status).toBe(400);
    expect(typeof created.body.message).toBe("string");
    expect(created.body.message.length).toBeGreaterThan(0);

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(0);
  });
});
