/**
 * AC-030/AC-031: a shelf or book that belongs to another user is reported as not found,
 * revealing nothing about it and changing nothing, across every book operation.
 */
import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { addBook, listBooks, patchBook } from "../../src/books/service.js";
import { db } from "../../src/db.js";
import { books, shelves, users } from "../../src/schema.js";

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

describe("AC-030 shelf-books ownership", () => {
  it("ac030 returns not found when viewing another user's shelf books, revealing nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Mystery Favorites");
    await addBook(owner, shelfId, "The Girl with the Dragon Tattoo", "Stieg Larsson");

    const result = await listBooks(attacker, shelfId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });

  it("ac030 returns not found when adding a book to another user's shelf, and adds nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Mystery Favorites");
    await addBook(owner, shelfId, "The Girl with the Dragon Tattoo", "Stieg Larsson");

    const result = await addBook(attacker, shelfId, "Bob's Book", "Bob Smith");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const list = await listBooks(owner, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books).toHaveLength(1);
    expect(list.books[0].title).toBe("The Girl with the Dragon Tattoo");
  });
});

describe("AC-031 book ownership", () => {
  it("ac031 returns not found when viewing another user's book via the shelf listing, revealing nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Mystery Favorites");
    await addBook(owner, shelfId, "The Girl with the Dragon Tattoo", "Stieg Larsson");

    const result = await listBooks(attacker, shelfId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });

  it("ac031 returns not found when editing another user's book, and leaves title/author unchanged", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Mystery Favorites");
    const added = await addBook(owner, shelfId, "The Girl with the Dragon Tattoo", "Stieg Larsson");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(attacker, added.book.id, {
      title: "Hacked Title",
      author: "Hacker",
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.id, added.book.id));
    expect(rows[0]).toMatchObject({
      title: "The Girl with the Dragon Tattoo",
      author: "Stieg Larsson",
    });
  });

  it("ac031 returns not found when toggling another user's book read status, and leaves it unchanged", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const shelfId = await createShelfRow(owner, "Mystery Favorites");
    const added = await addBook(owner, shelfId, "The Girl with the Dragon Tattoo", "Stieg Larsson");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(attacker, added.book.id, { isRead: true });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const database = await db();
    const rows = await database.select().from(books).where(eq(books.id, added.book.id));
    expect(rows[0].isRead).toBe(false);
  });
});
