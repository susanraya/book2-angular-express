/**
 * Create-shelf logic: rejects a name already used by one of the caller's own shelves,
 * otherwise persists the new shelf.
 */
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import { db } from "../db.js";
import { NAME_TAKEN, SHELF_NOT_FOUND } from "../errors.js";
import { books, shelves } from "../schema.js";

export type Shelf = { id: string; name: string; createdAt: Date };

export type CreateShelfResult =
  { ok: true; shelf: Shelf } | { ok: false; error: typeof NAME_TAKEN };

export type RenameShelfResult =
  { ok: true; shelf: Shelf } | { ok: false; error: typeof NAME_TAKEN | typeof SHELF_NOT_FOUND };

export type DeleteShelfResult = { ok: true } | { ok: false; error: typeof SHELF_NOT_FOUND };

/**
 * Lists `userId`'s own shelves. Never another user's. An empty array when the user has
 * created none yet.
 */
export async function listShelves(userId: string): Promise<Shelf[]> {
  const database = await db();

  const rows = await database
    .select({ id: shelves.id, name: shelves.name, createdAt: shelves.createdAt })
    .from(shelves)
    .where(eq(shelves.userId, userId));

  return rows;
}

/**
 * Creates a shelf named `name` for `userId`. Reports `NAME_TAKEN` instead, and creates
 * nothing, when that user already has a shelf with that exact name.
 */
export async function createShelf(userId: string, name: string): Promise<CreateShelfResult> {
  const database = await db();

  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.userId, userId), eq(shelves.name, name)))
    .limit(1);
  if (existing.length > 0) {
    return { ok: false, error: NAME_TAKEN };
  }

  const id = randomUUID();
  const createdAt = new Date();
  await database.insert(shelves).values({ id, userId, name, createdAt });

  return { ok: true, shelf: { id, name, createdAt } };
}

/**
 * Renames `userId`'s shelf `shelfId` to `name`. Reports `SHELF_NOT_FOUND` when the shelf
 * does not exist or is not owned by `userId`. Reports `NAME_TAKEN`, and renames nothing,
 * when that user already has a different shelf with that exact name.
 */
export async function renameShelf(
  userId: string,
  shelfId: string,
  name: string,
): Promise<RenameShelfResult> {
  const database = await db();

  const owned = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .limit(1);
  if (owned.length === 0) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  const existing = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.userId, userId), eq(shelves.name, name)))
    .limit(1);
  if (existing.length > 0 && existing[0].id !== shelfId) {
    return { ok: false, error: NAME_TAKEN };
  }

  await database.update(shelves).set({ name }).where(eq(shelves.id, shelfId));

  const [row] = await database
    .select({ id: shelves.id, name: shelves.name, createdAt: shelves.createdAt })
    .from(shelves)
    .where(eq(shelves.id, shelfId))
    .limit(1);

  return { ok: true, shelf: row };
}

/**
 * Deletes `userId`'s shelf `shelfId` and every book on it. Reports `SHELF_NOT_FOUND`, and
 * deletes nothing, when the shelf does not exist or is not owned by `userId`.
 */
export async function deleteShelf(userId: string, shelfId: string): Promise<DeleteShelfResult> {
  const database = await db();

  const owned = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .limit(1);
  if (owned.length === 0) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  await database.delete(books).where(eq(books.shelfId, shelfId));
  await database.delete(shelves).where(eq(shelves.id, shelfId));

  return { ok: true };
}
