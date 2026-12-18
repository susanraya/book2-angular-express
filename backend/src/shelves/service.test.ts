import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { db } from "../db.js";
import { books, shelves, users } from "../schema.js";
import { createShelf, deleteShelf, listShelves, renameShelf } from "./service.js";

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

describe("listShelves", () => {
  it("ac014 returns only the given user's own shelves", async () => {
    const userA = await createUser();
    const userB = await createUser();
    await createShelf(userA, "Sci-Fi");
    await createShelf(userA, "Fantasy");
    await createShelf(userB, "Diego's Cookbooks");

    const result = await listShelves(userA);

    expect(result).toHaveLength(2);
    expect(result.map((shelf) => shelf.name).sort()).toEqual(["Fantasy", "Sci-Fi"]);
    expect(result.some((shelf) => shelf.name === "Diego's Cookbooks")).toBe(false);
  });

  it("ac015 returns an empty array for a user with no shelves", async () => {
    const userId = await createUser();

    const result = await listShelves(userId);

    expect(result).toEqual([]);
  });
});

describe("renameShelf", () => {
  it("ac016 renames an owned shelf to an unused valid name", async () => {
    const userId = await createUser();
    const created = await createShelf(userId, "Mystery");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const result = await renameShelf(userId, created.shelf.id, "Thriller");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shelf.name).toBe("Thriller");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, created.shelf.id));
    expect(rows[0].name).toBe("Thriller");
  });

  it("ac016 accepts a 1-character name", async () => {
    const userId = await createUser();
    const created = await createShelf(userId, "Cookbooks");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const result = await renameShelf(userId, created.shelf.id, "A");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shelf.name).toBe("A");
  });

  it("ac016 accepts a 100-character name", async () => {
    const userId = await createUser();
    const created = await createShelf(userId, "Travel");
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const longName = "A".repeat(100);

    const result = await renameShelf(userId, created.shelf.id, longName);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shelf.name).toBe(longName);
  });

  it("ac016 allows renaming to a name unchanged from itself", async () => {
    const userId = await createUser();
    const created = await createShelf(userId, "Same");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const result = await renameShelf(userId, created.shelf.id, "Same");

    expect(result.ok).toBe(true);
  });

  it("ac016 allows reusing a name owned by a different user", async () => {
    const userA = await createUser();
    const userB = await createUser();
    const shelfA = await createShelf(userA, "Nonfiction");
    const shelfB = await createShelf(userB, "Classics");
    expect(shelfA.ok).toBe(true);
    expect(shelfB.ok).toBe(true);
    if (!shelfA.ok) return;

    const result = await renameShelf(userA, shelfA.shelf.id, "Classics");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.shelf.name).toBe("Classics");
  });

  it("ac016 returns not found for a shelf owned by another user", async () => {
    const owner = await createUser();
    const other = await createUser();
    const created = await createShelf(owner, "Diaries");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const result = await renameShelf(other, created.shelf.id, "NewName");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, created.shelf.id));
    expect(rows[0].name).toBe("Diaries");
  });

  it("ac016 returns not found for a nonexistent shelf", async () => {
    const userId = await createUser();

    const result = await renameShelf(userId, randomUUID(), "Whatever");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");
  });

  it("ac030 returns not found when renaming another user's shelf, revealing nothing and changing nothing", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const created = await createShelf(owner, "Mystery Favorites");
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const result = await renameShelf(attacker, created.shelf.id, "Bob's Takeover");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const ownerList = await listShelves(owner);
    expect(ownerList.map((shelf) => shelf.name)).toEqual(["Mystery Favorites"]);
  });

  it("ac017 rejects a name already used by another of the owner's shelves", async () => {
    const userId = await createUser();
    const fiction = await createShelf(userId, "Fiction");
    const nonfiction = await createShelf(userId, "Non-fiction");
    expect(fiction.ok).toBe(true);
    expect(nonfiction.ok).toBe(true);
    if (!nonfiction.ok) return;

    const result = await renameShelf(userId, nonfiction.shelf.id, "Fiction");

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("name_taken");

    const database = await db();
    const rows = await database.select().from(shelves).where(eq(shelves.id, nonfiction.shelf.id));
    expect(rows[0].name).toBe("Non-fiction");
  });
});

describe("deleteShelf ownership (AC-030)", () => {
  it("ac030 returns not found when deleting another user's shelf, and keeps it and its books intact", async () => {
    const owner = await createUser();
    const attacker = await createUser();
    const created = await createShelf(owner, "Mystery Favorites");
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const database = await db();
    await database.insert(books).values({
      id: randomUUID(),
      shelfId: created.shelf.id,
      title: "The Girl with the Dragon Tattoo",
      author: "Stieg Larsson",
      isRead: false,
      createdAt: new Date(),
    });

    const result = await deleteShelf(attacker, created.shelf.id);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.error).toBe("shelf_not_found");

    const shelfRows = await database.select().from(shelves).where(eq(shelves.id, created.shelf.id));
    expect(shelfRows).toHaveLength(1);
    const bookRows = await database.select().from(books).where(eq(books.shelfId, created.shelf.id));
    expect(bookRows).toHaveLength(1);
  });
});
