import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { db } from "../db.js";
import { shelves, users } from "../schema.js";
import { addBook, listBooks, maxBooksPerShelf, patchBook } from "./service.js";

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

describe("listBooks", () => {
  it("ac023 lists books newest-first with title, author and read status", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);

    const dune = await addBook(userId, shelfId, "Dune", "Frank Herbert");
    const neuromancer = await addBook(userId, shelfId, "Neuromancer", "William Gibson");
    expect(dune.ok).toBe(true);
    expect(neuromancer.ok).toBe(true);
    if (!neuromancer.ok) return;

    const patched = await patchBook(userId, neuromancer.book.id, { isRead: true });
    expect(patched.ok).toBe(true);

    const result = await listBooks(userId, shelfId);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.books).toHaveLength(2);
    expect(result.books[0]).toMatchObject({
      title: "Neuromancer",
      author: "William Gibson",
      isRead: true,
    });
    expect(result.books[1]).toMatchObject({
      title: "Dune",
      author: "Frank Herbert",
      isRead: false,
    });
  });

  it("ac024 returns an empty list for a shelf with no books", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);

    const result = await listBooks(userId, shelfId);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.books).toEqual([]);
  });

  it("ac023 returns not found for a shelf owned by another user", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelfId = await createShelfRow(owner);
    await addBook(owner, shelfId, "Book X", "Author Y");

    const result = await listBooks(other, shelfId);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });

  it("ac023 returns not found for a nonexistent shelf", async () => {
    const userId = await createUser();

    const result = await listBooks(userId, randomUUID());

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });
});

describe("patchBook", () => {
  it("ac025 updates title and author and shows them in the listing", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "The Hobit", "J.R.R Tolkein");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(userId, added.book.id, {
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.book.title).toBe("The Hobbit");
    expect(result.book.author).toBe("J.R.R. Tolkien");

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ title: "The Hobbit", author: "J.R.R. Tolkien" });
  });

  it("ac025 toggles isRead without changing title or author when not given", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "Dune", "Frank Herbert");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(userId, added.book.id, { isRead: true });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.book.isRead).toBe(true);
    expect(result.book.title).toBe("Dune");
    expect(result.book.author).toBe("Frank Herbert");
  });

  it("ac026 rejects an empty title and leaves the book unchanged", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "The Hobbit", "J.R.R. Tolkien");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(userId, added.book.id, {
      title: "",
      author: "J.R.R. Tolkien",
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("validation_error");

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ title: "The Hobbit", author: "J.R.R. Tolkien" });
  });

  it("ac026 rejects an empty author and leaves the book unchanged", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "The Hobbit", "J.R.R. Tolkien");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(userId, added.book.id, {
      title: "The Hobbit",
      author: "",
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("validation_error");

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ title: "The Hobbit", author: "J.R.R. Tolkien" });
  });

  it("ac025 returns not found for a book owned by another user, and leaves it unchanged", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelfId = await createShelfRow(owner);
    const added = await addBook(owner, shelfId, "Dune", "Frank Herbert");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(other, added.book.id, {
      title: "Dune Messiah",
      author: "Frank Herbert",
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const list = await listBooks(owner, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ title: "Dune", author: "Frank Herbert" });
  });

  it("ac025 returns not found for a nonexistent book", async () => {
    const userId = await createUser();

    const result = await patchBook(userId, randomUUID(), { title: "X", author: "Y" });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");
  });

  it("ac027 marks an unread book as read, reflected in the shelf list", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "Dune", "Frank Herbert");
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    expect(added.book.isRead).toBe(false);

    const result = await patchBook(userId, added.book.id, { isRead: true });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.book.isRead).toBe(true);

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ id: added.book.id, isRead: true });
  });

  it("ac027 returns not found when marking another user's book as read, and leaves it unchanged", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelfId = await createShelfRow(owner);
    const added = await addBook(owner, shelfId, "Moby Dick", "Herman Melville");
    expect(added.ok).toBe(true);
    if (!added.ok) return;

    const result = await patchBook(other, added.book.id, { isRead: true });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const list = await listBooks(owner, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ isRead: false });
  });

  it("ac028 marks a read book as unread, reflected in the shelf list", async () => {
    const userId = await createUser();
    const shelfId = await createShelfRow(userId);
    const added = await addBook(userId, shelfId, "Dune Messiah", "Frank Herbert");
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const marked = await patchBook(userId, added.book.id, { isRead: true });
    expect(marked.ok).toBe(true);

    const result = await patchBook(userId, added.book.id, { isRead: false });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.book.isRead).toBe(false);

    const list = await listBooks(userId, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ id: added.book.id, isRead: false });
  });

  it("ac028 returns not found when marking another user's book as unread, and leaves it unchanged", async () => {
    const owner = await createUser();
    const other = await createUser();
    const shelfId = await createShelfRow(owner);
    const added = await addBook(owner, shelfId, "War and Peace", "Leo Tolstoy");
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    const marked = await patchBook(owner, added.book.id, { isRead: true });
    expect(marked.ok).toBe(true);

    const result = await patchBook(other, added.book.id, { isRead: false });

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("book_not_found");

    const list = await listBooks(owner, shelfId);
    expect(list.ok).toBe(true);
    if (!list.ok) return;
    expect(list.books[0]).toMatchObject({ isRead: true });
  });
});
