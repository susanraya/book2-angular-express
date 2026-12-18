import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";
import { deleteBook } from "../../src/books/service.js";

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

/** Inserts a shelf row directly for a given user. */
async function createShelfRow(userId: string, name: string): Promise<string> {
  const database = await db();
  const id = randomUUID();
  await database.insert(shelves).values({ id, userId, name, createdAt: new Date() });
  return id;
}

/** Inserts a book directly, for tests that only need its row to exist. */
async function addBookRow(shelfId: string, title: string, author: string): Promise<string> {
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

describe("deleteBook", () => {
  it("ac029 deletes an owned book, leaving the other books on the shelf", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId, "Fantasy");
    const dune = await addBookRow(shelfId, "Dune", "Frank Herbert");
    const hobbit = await addBookRow(shelfId, "Hobbit", "J.R.R. Tolkien");
    const mistborn = await addBookRow(shelfId, "Mistborn", "Brandon Sanderson");

    const result = await deleteBook(userId, hobbit);

    expect(result.ok).toBe(true);

    const database = await db();
    const remaining = await database.select().from(books).where(eq(books.shelfId, shelfId));
    expect(remaining).toHaveLength(2);
    expect(remaining.some((row) => row.id === hobbit)).toBe(false);
    expect(remaining.some((row) => row.id === dune)).toBe(true);
    expect(remaining.some((row) => row.id === mistborn)).toBe(true);
  });

  it("ac029 returns not found for a book owned by another user, and deletes nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Sci-Fi");
    const bookId = await addBookRow(shelfId, "Foundation", "Isaac Asimov");

    const result = await deleteBook(attacker, bookId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.id, bookId));
    expect(rows).toHaveLength(1);
  });

  it("ac029 returns not found for a nonexistent book", async () => {
    const userId = await createUser();

    const result = await deleteBook(userId, randomUUID());

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");
  });
});
