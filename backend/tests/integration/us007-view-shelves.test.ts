import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../src/app.js";

describe("US-007 view my list of shelves", () => {
  it("TC-035 User lists only their own shelves", async () => {
    const app = createApp();
    const mariaPw = "Str0ngP@ss1";
    const diegoPw = "Str0ngP@ss2";

    const mariaRegistered = await request(app).post("/auth/register").send({
      email: "maria@example.com",
      password: mariaPw,
    });
    expect(mariaRegistered.status).toBe(200);
    const mariaTok = mariaRegistered.body.sessionToken;

    const sciFi = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${mariaTok}`)
      .send({ name: "Sci-Fi" });
    expect(sciFi.status).toBe(201);

    const fantasy = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${mariaTok}`)
      .send({ name: "Fantasy" });
    expect(fantasy.status).toBe(201);

    const diegoRegistered = await request(app).post("/auth/register").send({
      email: "diego@example.com",
      password: diegoPw,
    });
    expect(diegoRegistered.status).toBe(200);
    const diegoTok = diegoRegistered.body.sessionToken;

    const cookbooks = await request(app)
      .post("/shelves")
      .set("Authorization", `Bearer ${diegoTok}`)
      .send({ name: "Diego's Cookbooks" });
    expect(cookbooks.status).toBe(201);

    const mariaLogin = await request(app).post("/auth/login").send({
      email: "maria@example.com",
      password: mariaPw,
    });
    expect(mariaLogin.status).toBe(200);
    const mariaSessionTok = mariaLogin.body.sessionToken;
    expect(typeof mariaSessionTok).toBe("string");
    expect(mariaSessionTok.length).toBeGreaterThan(0);

    const list = await request(app)
      .get("/shelves")
      .set("Authorization", `Bearer ${mariaSessionTok}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(2);
    const names = list.body.map((shelf: { name: string }) => shelf.name);
    expect(names).toContain("Sci-Fi");
    expect(names).toContain("Fantasy");
    expect(names).not.toContain("Diego's Cookbooks");
  });

  it("TC-037 Shelves list is empty for a user with no shelves", async () => {
    const app = createApp();
    const pw = "Str0ngP@ss3";

    const registered = await request(app).post("/auth/register").send({
      email: "elena@example.com",
      password: pw,
    });
    expect(registered.status).toBe(200);
    const tok = registered.body.sessionToken;

    const list = await request(app).get("/shelves").set("Authorization", `Bearer ${tok}`);

    expect(list.status).toBe(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(0);
  });
});
