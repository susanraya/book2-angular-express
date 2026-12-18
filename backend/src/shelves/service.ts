/**
 * Create-shelf logic: rejects a name already used by one of the caller's own shelves,
 * otherwise persists the new shelf.
 */
import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";

import { db } from "../db.js";
import { NAME_TAKEN } from "../errors.js";
import { shelves } from "../schema.js";

export type Shelf = { id: string; name: string; createdAt: Date };

export type CreateShelfResult =
  { ok: true; shelf: Shelf } | { ok: false; error: typeof NAME_TAKEN };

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
