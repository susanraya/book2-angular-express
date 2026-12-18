/**
 * Book logic: listing, adding, editing and deleting books on a shelf, always scoped to
 * the shelf's owner. A shelf or book that does not exist, or belongs to someone else,
 * is reported as not found rather than distinguished.
 */
import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import type { BookPatchIn } from "../api-models.js";
import { db } from "../db.js";
import { BOOK_NOT_FOUND, SHELF_FULL, SHELF_NOT_FOUND, VALIDATION_ERROR } from "../errors.js";
import { books, shelves } from "../schema.js";

/**
 * The maximum number of books a single shelf may hold: an operator-configured
 * deployment setting (MAX_BOOKS_PER_SHELF), defaulting to 50, not user-editable.
 */
export function maxBooksPerShelf(): number {
  return Number(process.env.MAX_BOOKS_PER_SHELF ?? 50);
}

export type Book = {
  id: string;
  title: string;
  author: string;
  isRead: boolean;
  createdAt: Date;
};

export type ListBooksResult =
  { ok: true; books: Book[] } | { ok: false; error: typeof SHELF_NOT_FOUND };

export type AddBookResult =
  { ok: true; book: Book } | { ok: false; error: typeof SHELF_NOT_FOUND | typeof SHELF_FULL };

export type PatchBookResult =
  { ok: true; book: Book } | { ok: false; error: typeof BOOK_NOT_FOUND | typeof VALIDATION_ERROR };

export type DeleteBookResult = { ok: true } | { ok: false; error: typeof BOOK_NOT_FOUND };

/** Whether `userId` owns shelf `shelfId`. */
async function ownsShelf(userId: string, shelfId: string): Promise<boolean> {
  const database = await db();
  const owned = await database
    .select({ id: shelves.id })
    .from(shelves)
    .where(and(eq(shelves.id, shelfId), eq(shelves.userId, userId)))
    .limit(1);
  return owned.length > 0;
}

/**
 * Lists the books on `userId`'s shelf `shelfId`, newest-first. Reports `SHELF_NOT_FOUND`
 * when the shelf does not exist or is not owned by `userId`.
 */
export async function listBooks(userId: string, shelfId: string): Promise<ListBooksResult> {
  if (!(await ownsShelf(userId, shelfId))) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  const database = await db();
  const rows = await database
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
      isRead: books.isRead,
      createdAt: books.createdAt,
    })
    .from(books)
    .where(eq(books.shelfId, shelfId))
    .orderBy(desc(books.createdAt));

  return { ok: true, books: rows };
}

/**
 * Adds a book with `title` and `author` (unread by default) to `userId`'s shelf
 * `shelfId`. Reports `SHELF_NOT_FOUND` when the shelf does not exist or is not owned by
 * `userId`. Reports `SHELF_FULL`, and adds nothing, when the shelf already holds
 * `MAX_BOOKS_PER_SHELF` books.
 */
export async function addBook(
  userId: string,
  shelfId: string,
  title: string,
  author: string,
): Promise<AddBookResult> {
  if (!(await ownsShelf(userId, shelfId))) {
    return { ok: false, error: SHELF_NOT_FOUND };
  }

  const database = await db();
  const existing = await database
    .select({ id: books.id })
    .from(books)
    .where(eq(books.shelfId, shelfId));
  if (existing.length >= maxBooksPerShelf()) {
    return { ok: false, error: SHELF_FULL };
  }

  const id = randomUUID();
  const createdAt = new Date();
  const isRead = false;
  await database.insert(books).values({ id, shelfId, title, author, isRead, createdAt });

  return { ok: true, book: { id, title, author, isRead, createdAt } };
}

/** Matches a well-formed UUID, the only shape book and shelf ids ever take. */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The book row for `bookId`, only when it sits on a shelf owned by `userId`. */
async function ownedBook(userId: string, bookId: string) {
  if (!UUID_RE.test(bookId)) {
    // A malformed id can never match a real book: report not found rather than let the
    // database reject it as an invalid uuid literal.
    return undefined;
  }

  const database = await db();
  const rows = await database
    .select({
      id: books.id,
      title: books.title,
      author: books.author,
      isRead: books.isRead,
      createdAt: books.createdAt,
    })
    .from(books)
    .innerJoin(shelves, eq(books.shelfId, shelves.id))
    .where(and(eq(books.id, bookId), eq(shelves.userId, userId)))
    .limit(1);
  return rows[0];
}

/**
 * Edits `userId`'s book `bookId`: any of `title`, `author` and `isRead` given in `patch`
 * replace the current value, the rest stay as they are. Reports `VALIDATION_ERROR` when a
 * given `title` or `author` is empty, and changes nothing. Reports `BOOK_NOT_FOUND` when
 * the book does not exist or is not owned by `userId` (via its shelf).
 */
export async function patchBook(
  userId: string,
  bookId: string,
  patch: BookPatchIn,
): Promise<PatchBookResult> {
  if (patch.title !== undefined && patch.title.length === 0) {
    return { ok: false, error: VALIDATION_ERROR };
  }
  if (patch.author !== undefined && patch.author.length === 0) {
    return { ok: false, error: VALIDATION_ERROR };
  }

  const existing = await ownedBook(userId, bookId);
  if (!existing) {
    return { ok: false, error: BOOK_NOT_FOUND };
  }

  const database = await db();
  const next = {
    title: patch.title ?? existing.title,
    author: patch.author ?? existing.author,
    isRead: patch.isRead ?? existing.isRead,
  };
  await database.update(books).set(next).where(eq(books.id, bookId));

  return { ok: true, book: { id: bookId, createdAt: existing.createdAt, ...next } };
}

/**
 * Deletes `userId`'s book `bookId`. Reports `BOOK_NOT_FOUND`, and deletes nothing, when
 * the book does not exist or is not owned by `userId` (via its shelf).
 */
export async function deleteBook(userId: string, bookId: string): Promise<DeleteBookResult> {
  const existing = await ownedBook(userId, bookId);
  if (!existing) {
    return { ok: false, error: BOOK_NOT_FOUND };
  }

  const database = await db();
  await database.delete(books).where(eq(books.id, bookId));

  return { ok: true };
}
