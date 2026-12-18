import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { db } from "../db.js";
import { shelves, users } from "../schema.js";
import { addBook, listBooks, maxBooksPerShelf } from "./service.js";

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

/** Inserts a bare shelf row owned by `userId`. */
async function createShelfRow(userId: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(shelves).values({ id, userId, name: `Shelf ${id}`, createdAt: new Date() });
  return id;
}

describe("addBook", () => {
  it("ac020 adds a book with title and author, unread by default", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);

    const result = await addBook(userId, shelfId, "Dune", "Frank Herbert");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.book.title).toBe("Dune");
    expect(result.book.author).toBe("Frank Herbert");
    expect(result.book.isRead).toBe(false);
    expect(result.book.id).toBeTruthy();
  });

  it("ac020 puts the newly added book first in the newest-first list", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    await addBook(userId, shelfId, "First Book", "Author One");

    const added = await addBook(userId, shelfId, "Second Book", "Author Two");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await listBooks(userId, shelfId);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.books[0].id).toBe(added.book.id);
    expect(result.books).toHaveLength(2);
  });

  it("ac022 rejects adding to a shelf already at the book limit, and adds nothing", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const limit = maxBooksPerShelf();
    for (let i = 0; i < limit; i++) {
      const result = await addBook(userId, shelfId, `Book ${i}`, `Author ${i}`);
      expect(result.ok).toBe(true);
    }

    const result = await addBook(userId, shelfId, "One Too Many", "Someone Writer");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_full");

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books).toHaveLength(limit);
  });

  it("ac022 adds the book at exactly the limit minus one, reaching the limit", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const limit = maxBooksPerShelf();
    for (let i = 0; i < limit - 1; i++) {
      const result = await addBook(userId, shelfId, `Book ${i}`, `Author ${i}`);
      expect(result.ok).toBe(true);
    }

    const result = await addBook(userId, shelfId, "The Last One", "Author Last");

    expect(result.ok).toBe(true);
    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books).toHaveLength(limit);
  });

  it("ac020 returns not found for a shelf owned by another user, and adds nothing", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelfId = await createShelfRow(owner);

    const result = await addBook(other, shelfId, "Book X", "Author Y");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const list = await listBooks(owner, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books).toHaveLength(0);
  });

  it("ac020 returns not found for a nonexistent shelf", async () => {
    const userId = await createUser();

    const result = await addBook(userId, randomUUID(), "Book X", "Author Y");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });
});
