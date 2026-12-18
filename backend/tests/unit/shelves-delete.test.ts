import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { createShelf, deleteShelf } from "../../src/shelves/service.js";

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

/** Inserts a book directly, for tests that only need its row to exist. */
async function addBook(shelfId: string, title: string, author: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(books).values({
    id,
    shelfId,
    title,
    author,
    isRead: false,
    createdAt: new Date(),
  });
  return id;
}

describe("deleteShelf", () => {
  it("ac019 deletes an owned shelf and all of its books", async () => {
    const userId = await createUser();
    const created = await createShelf(userId, "Sci-Fi");
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const bookA = await addBook(created.shelf.id, "1984", "George Orwell");
    const bookB = await addBook(created.shelf.id, "Dune", "Frank Herbert");

    const result = await deleteShelf(userId, created.shelf.id);

    expect(result.ok).toBe(true);

    const database = await db();
    const shelfRows = await database.select().from(shelves).where(eq(shelves.id, created.shelf.id));
    expect(shelfRows).toHaveLength(0);

    const bookRows = await database.select().from(books).where(eq(books.shelfId, created.shelf.id));
    expect(bookRows).toHaveLength(0);
    expect(bookRows.some((row) => row.id === bookA)).toBe(false);
    expect(bookRows.some((row) => row.id === bookB)).toBe(false);
  });

  it("ac019 returns not found for a shelf owned by another user, and deletes nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const created = await createShelf(owner, "Mia's Shelf");
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    await addBook(created.shelf.id, "Emma", "Jane Austen");

    const result = await deleteShelf(attacker, created.shelf.id);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const database = await db();
    const shelfRows = await database.select().from(shelves).where(eq(shelves.id, created.shelf.id));
    expect(shelfRows).toHaveLength(1);
    const bookRows = await database.select().from(books).where(eq(books.shelfId, created.shelf.id));
    expect(bookRows).toHaveLength(1);
  });

  it("ac019 returns not found for a nonexistent shelf", async () => {
    const userId = await createUser();

    const result = await deleteShelf(userId, randomUUID());

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });
});
