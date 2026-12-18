import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../db.js";
import { shelves, users } from "../schema.js";
import { createShelf } from "./service.js";

/** Inserts a bare user row so shelves can reference a real `userId`. */
async function createUser(): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(users).values({
    id,
    email: `${id}@example.com`,
    passwordHash: "not-a-real-hash",
    createdAt: new Date(),
  });
  return id;
}

describe("createShelf", () => {
  it("ac011 creates a shelf with a valid name", async () => {
    const userId = await createUser();

    const result = await createShelf(userId, "Fantasy Reads");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shelf.name).toBe("Fantasy Reads");
    expect(result.shelf.id).toBeTruthy();

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.userId, userId));
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe("Fantasy Reads");
  });

  it("ac012 rejects a name the user already has, and creates no duplicate", async () => {
    const userId = await createUser();

    const first = await createShelf(userId, "History");
    expect(first.ok).toBe(true);

    const second = await createShelf(userId, "History");
    expect(second.ok).toBe(false);
    if (second.ok) return;
    expect(second.error.error).toBe("name_taken");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.userId, userId));
    expect(rows).toHaveLength(1);
  });

  it("ac012 lets two different users each have a shelf with the same name", async () => {
    const userA = await createUser();
    const userB = await createUser();

    const first = await createShelf(userA, "Classics");
    const second = await createShelf(userB, "Classics");

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
  });
});
